from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Pydantic Models
class TripCreate(BaseModel):
    name: str
    destination: str
    date: str

class Trip(BaseModel):
    id: str
    name: str
    destination: str
    date: str
    status: str = "active"  # active, completed
    created_at: datetime = Field(default_factory=datetime.utcnow)

class LuggageItemCreate(BaseModel):
    trip_id: str
    image_base64: str
    description: Optional[str] = ""

class LuggageItem(BaseModel):
    id: str
    trip_id: str
    image_base64: str
    description: Optional[str] = ""
    status: str = "pending"  # pending, present, missing
    checked_at: Optional[datetime] = None

class LuggageCheck(BaseModel):
    luggage_id: str
    status: str  # present, missing

class TripSummary(BaseModel):
    trip: Trip
    total_luggage: int
    present_count: int
    missing_count: int
    pending_count: int

# Trip Routes
@api_router.post("/trips", response_model=Trip)
async def create_trip(trip_data: TripCreate):
    trip_dict = trip_data.dict()
    trip_dict['id'] = str(uuid.uuid4())
    trip_dict['status'] = 'active'
    trip_dict['created_at'] = datetime.utcnow()
    
    result = await db.trips.insert_one(trip_dict)
    if result.inserted_id:
        return Trip(**trip_dict)
    raise HTTPException(status_code=400, detail="Failed to create trip")

@api_router.get("/trips", response_model=List[Trip])
async def get_trips():
    trips = await db.trips.find().to_list(1000)
    return [Trip(**{**trip, 'id': trip.get('id', str(trip['_id']))}) for trip in trips]

@api_router.get("/trips/{trip_id}", response_model=Trip)
async def get_trip(trip_id: str):
    trip = await db.trips.find_one({"id": trip_id})
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    return Trip(**{**trip, 'id': trip.get('id', str(trip['_id']))})

# Luggage Routes
@api_router.post("/luggage", response_model=LuggageItem)
async def add_luggage_item(luggage_data: LuggageItemCreate):
    # Verify trip exists
    trip = await db.trips.find_one({"id": luggage_data.trip_id})
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    luggage_dict = luggage_data.dict()
    luggage_dict['id'] = str(uuid.uuid4())
    luggage_dict['status'] = 'pending'
    luggage_dict['checked_at'] = None
    
    result = await db.luggage_items.insert_one(luggage_dict)
    if result.inserted_id:
        return LuggageItem(**luggage_dict)
    raise HTTPException(status_code=400, detail="Failed to add luggage item")

@api_router.get("/trips/{trip_id}/luggage", response_model=List[LuggageItem])
async def get_trip_luggage(trip_id: str):
    luggage_items = await db.luggage_items.find({"trip_id": trip_id}).to_list(1000)
    return [LuggageItem(**{**item, 'id': item.get('id', str(item['_id']))}) for item in luggage_items]

@api_router.put("/luggage/{luggage_id}/check", response_model=LuggageItem)
async def check_luggage_item(luggage_id: str, check_data: LuggageCheck):
    if check_data.status not in ["present", "missing"]:
        raise HTTPException(status_code=400, detail="Status must be 'present' or 'missing'")
    
    update_data = {
        "status": check_data.status,
        "checked_at": datetime.utcnow()
    }
    
    result = await db.luggage_items.update_one(
        {"id": luggage_id}, 
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Luggage item not found")
    
    updated_item = await db.luggage_items.find_one({"id": luggage_id})
    return LuggageItem(**{**updated_item, 'id': updated_item.get('id', str(updated_item['_id']))})

@api_router.get("/trips/{trip_id}/summary", response_model=TripSummary)
async def get_trip_summary(trip_id: str):
    # Get trip
    trip = await db.trips.find_one({"id": trip_id})
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    # Get luggage statistics
    luggage_items = await db.luggage_items.find({"trip_id": trip_id}).to_list(1000)
    
    total_count = len(luggage_items)
    present_count = sum(1 for item in luggage_items if item.get('status') == 'present')
    missing_count = sum(1 for item in luggage_items if item.get('status') == 'missing')
    pending_count = sum(1 for item in luggage_items if item.get('status') == 'pending')
    
    return TripSummary(
        trip=Trip(**{**trip, 'id': trip.get('id', str(trip['_id']))}),
        total_luggage=total_count,
        present_count=present_count,
        missing_count=missing_count,
        pending_count=pending_count
    )

@api_router.put("/trips/{trip_id}/complete")
async def complete_trip(trip_id: str):
    result = await db.trips.update_one(
        {"id": trip_id}, 
        {"$set": {"status": "completed"}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    return {"message": "Trip completed successfully"}

# Test route
@api_router.get("/")
async def root():
    return {"message": "Luggage Tracker API is running"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()