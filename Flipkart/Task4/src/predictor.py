import pickle
import pandas as pd
import numpy as np
import os

MODEL_PATH = r"c:\Users\user\Documents\Coding\Task4\models\incident_rf_model.pkl"

class IncidentPredictor:
    def __init__(self):
        self.model = None
        self.load_model()
        
    def load_model(self):
        if os.path.exists(MODEL_PATH):
            with open(MODEL_PATH, "rb") as f:
                self.model = pickle.load(f)
        else:
            print(f"Warning: Model not found at {MODEL_PATH}. Training a new one...")
            from src.model_training import train_incident_model
            train_incident_model()
            with open(MODEL_PATH, "rb") as f:
                self.model = pickle.load(f)

    def predict(self, vehicle_data):
        """
        Predicts incident probability for a DataFrame of vehicle data.
        Input DataFrame must contain: speed, engine_temperature, traffic_density, driver_behavior_score, weather, road_type
        """
        if self.model is None:
            return [0] * len(vehicle_data)
            
        # Preprocessing to match training features
        # Mapping weather and road type to codes (simple label encoding for demo)
        weather_map = {"Sunny": 0, "Rainy": 1, "Foggy": 2, "Cloudy": 3}
        road_map = {"Highway": 0, "Urban": 1, "Rural": 2}
        
        # Create a copy to avoid SettingWithCopy warnings
        df_processed = vehicle_data.copy()
        
        df_processed["weather_code"] = df_processed["weather"].map(weather_map).fillna(0)
        df_processed["road_type_code"] = df_processed["road_type"].map(road_map).fillna(0)
        df_processed["driver_score"] = df_processed["driver_behavior_score"]
        
        features = ["speed", "engine_temperature", "traffic_density", "driver_score", "weather_code", "road_type_code"]
        
        try:
            probs = self.model.predict_proba(df_processed[features])[:, 1] # Probability of class 1 (Incident)
            return probs
        except Exception as e:
            print(f"Prediction error: {e}")
            return [0] * len(vehicle_data)
