"""
Synthetic Data Generator for Fleet Optimization System
Author: Jathin Lalith Dachepalli
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import random
from typing import Dict, List, Tuple
import yaml

class SyntheticDataGenerator:
    """Generate realistic fleet and incident data for training"""
    
    def __init__(self, config_path: str = 'config.yaml'):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.geo_bounds = self.config['geo_bounds']
        self.data_config = self.config['data_generation']
        
    def generate_vehicle_data(self) -> pd.DataFrame:
        """Generate synthetic vehicle fleet data"""
        
        num_vehicles = self.data_config['num_vehicles']
        
        vehicles = []
        for i in range(num_vehicles):
            vehicle = {
                'vehicle_id': f'VEH_{i+1:03d}',
                'vehicle_type': random.choice(['Truck', 'Van', 'Mini-Truck']),
                'capacity_kg': random.randint(500, 2000),
                'fuel_efficiency': round(random.uniform(8, 15), 2),  # km/l
                'age_years': random.randint(1, 10),
                'last_maintenance_days': random.randint(0, 90)
            }
            vehicles.append(vehicle)
        
        return pd.DataFrame(vehicles)
    
    def generate_historical_incidents(self, days: int = 90) -> pd.DataFrame:
        """Generate historical incident data"""
        
        incidents = []
        start_date = datetime.now() - timedelta(days=days)
        
        # Generate incidents over the past days
        num_incidents = int(days * 5)  # ~5 incidents per day
        
        for i in range(num_incidents):
            incident_date = start_date + timedelta(
                days=random.randint(0, days),
                hours=random.randint(0, 23),
                minutes=random.randint(0, 59)
            )
            
            incident_type = random.choice([
                'Accident', 'Breakdown', 'Traffic Jam', 
                'Road Block', 'Weather', 'Other'
            ])
            
            incident = {
                'incident_id': f'INC_{i+1:05d}',
                'timestamp': incident_date,
                'latitude': random.uniform(
                    self.geo_bounds['lat_min'], 
                    self.geo_bounds['lat_max']
                ),
                'longitude': random.uniform(
                    self.geo_bounds['lon_min'], 
                    self.geo_bounds['lon_max']
                ),
                'incident_type': incident_type,
                'severity': random.choice(['Low', 'Medium', 'High']),
                'resolution_time_mins': random.randint(10, 180),
                'weather_condition': random.choice([
                    'Clear', 'Rain', 'Fog', 'Heavy Rain'
                ]),
                'road_type': random.choice(['Highway', 'Urban', 'Rural']),
                'time_of_day': incident_date.hour
            }
            incidents.append(incident)
        
        return pd.DataFrame(incidents)
    
    def generate_training_data(self, num_samples: int = 50000) -> pd.DataFrame:
        """Generate comprehensive training dataset"""
        
        print(f"Generating {num_samples} training samples...")
        
        data = []
        
        for i in range(num_samples):
            # Random timestamp
            timestamp = datetime.now() - timedelta(
                days=random.randint(0, 90),
                hours=random.randint(0, 23),
                minutes=random.randint(0, 59)
            )
            
            # Vehicle features
            speed = random.uniform(0, 100)
            engine_temp = random.uniform(70, 110)
            rpm = random.uniform(1000, 4000)
            
            # Driver behavior
            harsh_braking = random.randint(0, 10)
            harsh_acceleration = random.randint(0, 10)
            idle_time_mins = random.randint(0, 30)
            
            # Environmental factors
            weather = random.choice(['Clear', 'Rain', 'Fog', 'Heavy Rain'])
            road_type = random.choice(['Highway', 'Urban', 'Rural'])
            traffic_index = random.uniform(0, 1)
            
            # Time features
            hour = timestamp.hour
            day_of_week = timestamp.weekday()
            is_peak_hour = 1 if hour in [7, 8, 9, 17, 18, 19] else 0
            
            # Location
            latitude = random.uniform(
                self.geo_bounds['lat_min'], 
                self.geo_bounds['lat_max']
            )
            longitude = random.uniform(
                self.geo_bounds['lon_min'], 
                self.geo_bounds['lon_max']
            )
            
            # Historical incident density in area
            incident_history = random.uniform(0, 1)
            
            # Target variable - incident probability
            # Complex rule-based generation for realistic patterns
            incident_score = 0
            
            # Speed factors
            if speed < 20 or speed > 90:
                incident_score += 0.2
            
            # Engine health
            if engine_temp > 100:
                incident_score += 0.15
            
            # Driver behavior
            if harsh_braking > 7 or harsh_acceleration > 7:
                incident_score += 0.15
            
            # Weather
            if weather in ['Heavy Rain', 'Fog']:
                incident_score += 0.2
            
            # Traffic
            if traffic_index > 0.7:
                incident_score += 0.1
            
            # Time
            if hour in [22, 23, 0, 1, 2, 3, 4]:
                incident_score += 0.1
            
            # Historical incidents
            incident_score += incident_history * 0.1
            
            # Add some randomness
            incident_score += random.uniform(-0.1, 0.1)
            incident_score = max(0, min(1, incident_score))
            
            # Binary target
            incident_occurred = 1 if incident_score > 0.5 else 0
            
            sample = {
                'timestamp': timestamp,
                'vehicle_id': f'VEH_{random.randint(1, 50):03d}',
                'latitude': latitude,
                'longitude': longitude,
                'speed_kmh': round(speed, 2),
                'engine_temp_celsius': round(engine_temp, 2),
                'rpm': round(rpm, 2),
                'harsh_braking_count': harsh_braking,
                'harsh_acceleration_count': harsh_acceleration,
                'idle_time_mins': idle_time_mins,
                'weather': weather,
                'road_type': road_type,
                'traffic_index': round(traffic_index, 2),
                'hour': hour,
                'day_of_week': day_of_week,
                'is_peak_hour': is_peak_hour,
                'incident_history_score': round(incident_history, 2),
                'incident_probability': round(incident_score, 3),
                'incident_occurred': incident_occurred
            }
            
            data.append(sample)
            
            if (i + 1) % 10000 == 0:
                print(f"  Generated {i+1}/{num_samples} samples...")
        
        df = pd.DataFrame(data)
        print(f"✓ Training data generated: {df.shape}")
        print(f"  Incident rate: {df['incident_occurred'].mean():.2%}")
        
        return df
    
    def save_all_data(self):
        """Generate and save all datasets"""
        
        print("\n=== Generating All Datasets ===\n")
        
        # Vehicle data
        print("1. Generating vehicle fleet data...")
        vehicles_df = self.generate_vehicle_data()
        vehicles_df.to_csv('data/raw/vehicle_data.csv', index=False)
        print(f"✓ Saved: {vehicles_df.shape[0]} vehicles\n")
        
        # Historical incidents
        print("2. Generating historical incidents...")
        incidents_df = self.generate_historical_incidents()
        incidents_df.to_csv('data/raw/historical_incidents.csv', index=False)
        print(f"✓ Saved: {incidents_df.shape[0]} incidents\n")
        
        # Training data
        print("3. Generating training dataset...")
        training_df = self.generate_training_data()
        training_df.to_csv('data/processed/training_data.csv', index=False)
        print(f"✓ Saved: {training_df.shape[0]} training samples\n")
        
        print("=== All Data Generated Successfully! ===\n")
        
        return vehicles_df, incidents_df, training_df


if __name__ == "__main__":
    generator = SyntheticDataGenerator()
    generator.save_all_data()