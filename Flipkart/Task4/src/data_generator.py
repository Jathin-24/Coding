import time
import random
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Constants for simulation
VEHICLE_IDS = [f"KA-01-F-{i:04d}" for i in range(1001, 1011)]
LOCATIONS = [
    (12.9716, 77.5946), # Bangalore Central
    (12.9352, 77.6245), # Koramangala
    (12.9141, 77.6109), # BTM Layout
    (12.9784, 77.6408), # Indiranagar
    (13.0285, 77.5978), # Hebbal
    (12.9081, 77.6476), # HSR Layout
]

WEATHER_CONDITIONS = ["Sunny", "Rainy", "Foggy", "Cloudy"]
ROAD_TYPES = ["Highway", "Urban", "Rural"]

def generate_vehicle_data(vehicle_ids=VEHICLE_IDS):
    """
    Generates a list of dictionaries, each representing the current state of a vehicle.
    """
    data = []
    current_time = datetime.now()
    
    for vid in vehicle_ids:
        # Simulate slight movement from a base location
        base_lat, base_lon = random.choice(LOCATIONS)
        lat_noise = random.uniform(-0.02, 0.02)
        lon_noise = random.uniform(-0.02, 0.02)
        
        record = {
            "vehicle_id": vid,
            "timestamp": current_time,
            "latitude": base_lat + lat_noise,
            "longitude": base_lon + lon_noise,
            "speed": random.uniform(0, 100) if random.random() > 0.1 else 0, # 10% chance of being idle
            "engine_temperature": random.uniform(80, 110),
            "fuel_level": random.uniform(10, 100),
            "driver_behavior_score": random.randint(1, 10), # 1-10 scale
            "weather": random.choice(WEATHER_CONDITIONS),
            "traffic_density": random.uniform(0, 1), # 0 to 1
            "road_type": random.choice(ROAD_TYPES)
        }
        
        # Add some correlations for incident logic
        if record["speed"] > 80 and record["weather"] == "Rainy":
            record["incident_risk"] = "High"
        elif record["engine_temperature"] > 105:
            record["incident_risk"] = "Medium"
        else:
            record["incident_risk"] = "Low"
            
        data.append(record)
        
    return pd.DataFrame(data)

if __name__ == "__main__":
    # Test generation
    df = generate_vehicle_data()
    print(df.head())
