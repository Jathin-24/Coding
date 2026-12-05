import pandas as pd
import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

# Ensure models directory exists
MODEL_DIR = r"c:\Users\user\Documents\Coding\Task4\models"
os.makedirs(MODEL_DIR, exist_ok=True)

def generate_synthetic_training_data(n_samples=5000):
    """Generates synthetic data to train the initial checkout models."""
    np.random.seed(42)
    
    data = {
        "speed": np.random.uniform(0, 120, n_samples),
        "engine_temperature": np.random.uniform(80, 120, n_samples),
        "traffic_density": np.random.uniform(0, 1, n_samples),
        "driver_score": np.random.randint(1, 11, n_samples),
        "weather_code": np.random.randint(0, 4, n_samples), # Encoded weather
        "road_type_code": np.random.randint(0, 3, n_samples) # Encoded road type
    }
    
    df = pd.DataFrame(data)
    
    # Define target: Incident (0: No, 1: Yes)
    # Logic: High speed + High traffic OR High Temp -> Accident/Breakdown
    def get_target(row):
        if row["speed"] > 90 and row["traffic_density"] > 0.7:
            return 1 # Accident risk
        if row["engine_temperature"] > 110:
            return 1 # Breakdown risk
        if row["driver_score"] < 4 and row["speed"] > 60:
            return 1
        return 0
    
    df["incident"] = df.apply(get_target, axis=1)
    return df

def train_incident_model():
    print("Generating synthetic training data...")
    df = generate_synthetic_training_data()
    
    X = df.drop("incident", axis=1)
    y = df["incident"]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("Training Random Forest Model...")
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    print("Model Performance:")
    print(classification_report(y_test, y_pred))
    
    model_path = os.path.join(MODEL_DIR, "incident_rf_model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(model, f)
    print(f"Model saved to {model_path}")

if __name__ == "__main__":
    train_incident_model()
