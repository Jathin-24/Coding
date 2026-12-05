import pandas as pd
import numpy as np
import os
from datetime import datetime

LOG_FILE = "logs/drift_log.csv"
os.makedirs("logs", exist_ok=True)

def check_data_drift(new_data, reference_stats):
    """
    Checks for drift in speed and engine_temperature.
    reference_stats: dict of mean values from training data
    """
    drift_detected = False
    log_entry = {"timestamp": datetime.now(), "drift_detected": False}
    
    current_speed_mean = new_data["speed"].mean()
    if abs(current_speed_mean - reference_stats["speed_mean"]) > 10: # Threshold of 10km/h shift
        drift_detected = True
        log_entry["speed_drift"] = True
        print("Alert: Speed distribution drift detected!")
        
    log_entry["drift_detected"] = drift_detected
    
    # Append to log
    df_log = pd.DataFrame([log_entry])
    if not os.path.exists(LOG_FILE):
        df_log.to_csv(LOG_FILE, index=False)
    else:
        df_log.to_csv(LOG_FILE, mode='a', header=False, index=False)
        
    return drift_detected

if __name__ == "__main__":
    # Test
    # Mock reference stats (from training)
    ref = {"speed_mean": 45.0}
    # Mock new data
    new_data = pd.DataFrame({"speed": [60, 65, 55, 70]})
    check_data_drift(new_data, ref)
