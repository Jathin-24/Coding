"""
Real-time Data Stream Generator
Simulates live vehicle telemetry data
"""

import numpy as np
import pandas as pd
from datetime import datetime
import time
import random
from typing import Dict
import yaml
import json

class RealTimeStreamGenerator:
    """Generate continuous real-time vehicle data streams"""
    
    def __init__(self, config_path: str = 'config.yaml'):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.geo_bounds = self.config['geo_bounds']
        self.vehicles = self._initialize_vehicles()
        
    def _initialize_vehicles(self) -> Dict:
        """Initialize vehicle states"""
        
        vehicles = {}
        num_vehicles = self.config['data_generation']['num_vehicles']
        
        for i in range(num_vehicles):
            vehicle_id = f'VEH_{i+1:03d}'
            vehicles[vehicle_id] = {
                'latitude': random.uniform(
                    self.geo_bounds['lat_min'], 
                    self.geo_bounds['lat_max']
                ),
                'longitude': random.uniform(
                    self.geo_bounds['lon_min'], 
                    self.geo_bounds['lon_max']
                ),
                'speed': random.uniform(30, 70),
                'heading': random.uniform(0, 360),
                'engine_temp': random.uniform(80, 95),
                'rpm': random.uniform(1500, 3000),
                'fuel_level': random.uniform(20, 100)
            }
        
        return vehicles
    
    def _update_vehicle_state(self, vehicle_id: str) -> Dict:
        """Update single vehicle state with realistic physics"""
        
        vehicle = self.vehicles[vehicle_id]
        
        # Update position (simplified movement)
        speed_mps = vehicle['speed'] / 3.6  # km/h to m/s
        lat_change = (speed_mps / 111320) * np.cos(np.radians(vehicle['heading']))
        lon_change = (speed_mps / (111320 * np.cos(np.radians(vehicle['latitude'])))) * \
                     np.sin(np.radians(vehicle['heading']))
        
        vehicle['latitude'] += lat_change
        vehicle['longitude'] += lon_change
        
        # Keep within bounds
        vehicle['latitude'] = np.clip(
            vehicle['latitude'],
            self.geo_bounds['lat_min'],
            self.geo_bounds['lat_max']
        )
        vehicle['longitude'] = np.clip(
            vehicle['longitude'],
            self.geo_bounds['lon_min'],
            self.geo_bounds['lon_max']
        )
        
        # Update speed (with some variation)
        vehicle['speed'] += random.uniform(-5, 5)
        vehicle['speed'] = np.clip(vehicle['speed'], 0, 100)
        
        # Update heading (gradual turns)
        vehicle['heading'] += random.uniform(-10, 10)
        vehicle['heading'] = vehicle['heading'] % 360
        
        # Update engine metrics
        vehicle['engine_temp'] += random.uniform(-2, 2)
        vehicle['engine_temp'] = np.clip(vehicle['engine_temp'], 70, 110)
        
        vehicle['rpm'] = 1000 + (vehicle['speed'] * 30)
        vehicle['rpm'] += random.uniform(-100, 100)
        
        # Update fuel
        vehicle['fuel_level'] -= random.uniform(0.01, 0.05)
        if vehicle['fuel_level'] < 10:
            vehicle['fuel_level'] = random.uniform(80, 100)
        
        return vehicle
    
    def generate_stream_data(self, vehicle_id: str) -> Dict:
        """Generate one data point for a vehicle"""
        
        vehicle_state = self._update_vehicle_state(vehicle_id)
        
        # Generate additional features
        data_point = {
            'timestamp': datetime.now().isoformat(),
            'vehicle_id': vehicle_id,
            'latitude': round(vehicle_state['latitude'], 6),
            'longitude': round(vehicle_state['longitude'], 6),
            'speed_kmh': round(vehicle_state['speed'], 2),
            'heading': round(vehicle_state['heading'], 2),
            'engine_temp_celsius': round(vehicle_state['engine_temp'], 2),
            'rpm': round(vehicle_state['rpm'], 2),
            'fuel_level_percent': round(vehicle_state['fuel_level'], 2),
            
            # Driver behavior (simulated)
            'harsh_braking': random.randint(0, 2),
            'harsh_acceleration': random.randint(0, 2),
            'idle_time_secs': random.randint(0, 60),
            
            # Environmental
            'weather': random.choice(['Clear', 'Rain', 'Fog', 'Cloudy']),
            'road_type': random.choice(['Highway', 'Urban', 'Rural']),
            'traffic_index': round(random.uniform(0, 1), 2),
            
            # Time features
            'hour': datetime.now().hour,
            'day_of_week': datetime.now().weekday()
        }
        
        return data_point
    
    def stream_all_vehicles(self, duration_seconds: int = 60, 
                           interval_seconds: int = 5):
        """Stream data for all vehicles"""
        
        print(f"\n🚀 Starting real-time data stream for {len(self.vehicles)} vehicles")
        print(f"Duration: {duration_seconds}s | Interval: {interval_seconds}s\n")
        
        start_time = time.time()
        iteration = 0
        
        while (time.time() - start_time) < duration_seconds:
            iteration += 1
            batch_data = []
            
            for vehicle_id in self.vehicles:
                data_point = self.generate_stream_data(vehicle_id)
                batch_data.append(data_point)
            
            # Save to CSV (append mode)
            df = pd.DataFrame(batch_data)
            
            if iteration == 1:
                df.to_csv('data/streams/real_time_logs.csv', 
                         mode='w', index=False)
            else:
                df.to_csv('data/streams/real_time_logs.csv', 
                         mode='a', index=False, header=False)
            
            print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                  f"Iteration {iteration}: {len(batch_data)} data points generated")
            
            time.sleep(interval_seconds)
        
        print(f"\n✓ Stream completed. Total iterations: {iteration}")


if __name__ == "__main__":
    streamer = RealTimeStreamGenerator()
    streamer.stream_all_vehicles(duration_seconds=300, interval_seconds=5)