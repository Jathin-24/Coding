from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import json
import asyncio
from datetime import datetime
from typing import Dict, List, Set
import uuid

app = FastAPI()

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# In-memory storage for simplicity
class ChatRoom:
    def __init__(self):
        self.connections: Dict[str, WebSocket] = {}
        self.users: Dict[str, str] = {}  # connection_id: username
        self.messages: List[Dict] = []
        self.reactions: Dict[str, List[Dict]] = {}  # message_id: [reactions]

class ChatManager:
    def __init__(self):
        self.rooms: Dict[str, ChatRoom] = {
            "general": ChatRoom(),
            "random": ChatRoom(),
            "gaming": ChatRoom(),
            "music": ChatRoom()
        }
    
    async def connect(self, websocket: WebSocket, room_name: str, username: str):
        await websocket.accept()
        connection_id = str(uuid.uuid4())
        
        if room_name not in self.rooms:
            self.rooms[room_name] = ChatRoom()
            
        room = self.rooms[room_name]
        room.connections[connection_id] = websocket
        room.users[connection_id] = username
        
        # Send recent messages to new user
        for message in room.messages[-20:]:  # Last 20 messages
            await websocket.send_text(json.dumps(message))
        
        # Notify others about new user
        await self.broadcast_to_room(room_name, {
            "type": "user_joined",
            "username": username,
            "timestamp": datetime.now().isoformat(),
            "online_users": list(room.users.values())
        })
        
        return connection_id
    
    def disconnect(self, room_name: str, connection_id: str):
        if room_name in self.rooms and connection_id in self.rooms[room_name].connections:
            room = self.rooms[room_name]
            username = room.users.get(connection_id)
            del room.connections[connection_id]
            del room.users[connection_id]
            return username
        return None
    
    async def broadcast_to_room(self, room_name: str, message: dict):
        if room_name in self.rooms:
            room = self.rooms[room_name]
            disconnected = []
            for connection_id, websocket in room.connections.items():
                try:
                    await websocket.send_text(json.dumps(message))
                except:
                    disconnected.append(connection_id)
            
            # Clean up disconnected clients
            for conn_id in disconnected:
                if conn_id in room.connections:
                    del room.connections[conn_id]
                if conn_id in room.users:
                    del room.users[conn_id]
    
    async def add_message(self, room_name: str, username: str, content: str):
        message = {
            "id": str(uuid.uuid4()),
            "type": "message",
            "username": username,
            "content": content,
            "timestamp": datetime.now().isoformat(),
            "reactions": []
        }
        
        if room_name in self.rooms:
            self.rooms[room_name].messages.append(message)
            await self.broadcast_to_room(room_name, message)
    
    async def add_reaction(self, room_name: str, message_id: str, emoji: str, username: str):
        if room_name in self.rooms:
            room = self.rooms[room_name]
            
            # Find the message and add reaction
            for message in room.messages:
                if message["id"] == message_id:
                    # Check if user already reacted with this emoji
                    existing_reaction = None
                    for reaction in message["reactions"]:
                        if reaction["emoji"] == emoji:
                            existing_reaction = reaction
                            break
                    
                    if existing_reaction:
                        if username not in existing_reaction["users"]:
                            existing_reaction["users"].append(username)
                            existing_reaction["count"] += 1
                    else:
                        message["reactions"].append({
                            "emoji": emoji,
                            "users": [username],
                            "count": 1
                        })
                    
                    # Broadcast the updated message
                    await self.broadcast_to_room(room_name, {
                        "type": "reaction_update",
                        "message_id": message_id,
                        "reactions": message["reactions"]
                    })
                    break

manager = ChatManager()

@app.get("/")
async def get():
    with open("templates/index.html", "r", encoding="utf-8") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)

@app.websocket("/ws/{room_name}")
async def websocket_endpoint(websocket: WebSocket, room_name: str):
    # Get username from query params
    username = websocket.query_params.get("username", f"User{uuid.uuid4().hex[:6]}")
    connection_id = await manager.connect(websocket, room_name, username)
    
    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            if message_data["type"] == "message":
                await manager.add_message(room_name, username, message_data["content"])
            elif message_data["type"] == "reaction":
                await manager.add_reaction(
                    room_name, 
                    message_data["message_id"], 
                    message_data["emoji"], 
                    username
                )
                
    except WebSocketDisconnect:
        username = manager.disconnect(room_name, connection_id)
        if username:
            await manager.broadcast_to_room(room_name, {
                "type": "user_left",
                "username": username,
                "timestamp": datetime.now().isoformat(),
                "online_users": list(manager.rooms[room_name].users.values()) if room_name in manager.rooms else []
            })

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
