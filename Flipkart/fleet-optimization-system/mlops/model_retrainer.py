"""
Automated Model Retraining
Author: Jathin Lalith Dachepalli
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from datetime import datetime
import sys
import os
sys.path.append('..')

from src.models.incident_predictor import IncidentPredictor
from src.models.model_evaluator import ModelEvaluator
from mlops.drift_detector import DriftDetector
from mlops.version_manager import VersionManager


class ModelRetrainer:
    """Automated model retraining pipeline"""
    
    def __init__(self):
        self.predictor = IncidentPredictor()
        self.evaluator = ModelEvaluator()
        self.drift_detector = DriftDetector()
        self.version_manager = VersionManager()
    
    def collect_new_data(self, days: int = 7) -> pd.DataFrame:
        """Collect recent data for retraining"""
        
        print(f"\n📥 Collecting data from last {days} days...")
        
        # In production, this would query a database
        # For this project, we'll simulate by loading and sampling
        
        try:
            # Load streaming data
            stream_df = pd.read_csv('data/streams/real_time_logs.csv')
            
            # Add target variable (simulated)
            stream_df['incident_occurred'] = np.random.binomial(
                1, stream_df.get('incident_probability', 0.5)
            )
            
            print(f"✓ Collected {len(stream_df)} samples")
            return stream_df
            
        except FileNotFoundError:
            print("✗ No streaming data found")
            return pd.DataFrame()
    
    def retrain_models(self, new_data: pd.DataFrame, 
                      incremental: bool = False) -> bool:
        """Retrain models with new data"""
        
        print("\n🔄 Starting model retraining...")
        
        if len(new_data) < 1000:
            print("✗ Insufficient data for retraining (need at least 1000 samples)")
            return False
        
        # Combine with historical data if not incremental
        if not incremental:
            print("  Loading historical training data...")
            historical_data = pd.read_csv('data/processed/training_data.csv')
            combined_data = pd.concat([historical_data, new_data], ignore_index=True)
            print(f"  Combined dataset: {len(combined_data)} samples")
        else:
            combined_data = new_data
        
        # Split data
        train_df, temp_df = train_test_split(
            combined_data, test_size=0.3, random_state=42,
            stratify=combined_data['incident_occurred']
        )
        val_df, test_df = train_test_split(
            temp_df, test_size=0.5, random_state=42,
            stratify=temp_df['incident_occurred']
        )
        
        print(f"  Train: {len(train_df)} | Val: {len(val_df)} | Test: {len(test_df)}")
        
        # Preprocess data
        print("  Preprocessing data...")
        X_train, y_train = self.predictor.preprocess_data(train_df, fit=True)
        X_val, y_val = self.predictor.preprocess_data(val_df, fit=False)
        X_test, y_test = self.predictor.preprocess_data(test_df, fit=False)
        
        # Train models
        self.predictor.train_all_models(X_train, y_train, X_val, y_val)
        
        # Evaluate on test set
        print("\n📊 Evaluating retrained models...")
        
        y_pred_proba = self.predictor.predict_ensemble(X_test)
        y_pred = (y_pred_proba >= 0.5).astype(int)
        
        metrics = self.evaluator.evaluate_model(
            y_test, y_pred_proba, 'ensemble_retrained'
        )
        
        self.evaluator.print_evaluation('ensemble_retrained')
        
        # Save new version
        new_version = self.version_manager.get_next_version()
        self.predictor.save_models(version=new_version)
        
        # Log retraining event
        retrain_log = {
            'timestamp': datetime.now().isoformat(),
            'version': new_version,
            'training_samples': len(train_df),
            'test_accuracy': metrics['accuracy'],
            'test_roc_auc': metrics['roc_auc'],
            'incremental': incremental
        }
        
        with open('logs/model_retraining.log', 'a') as f:
            import json
            f.write(json.dumps(retrain_log) + '\n')
        
        print(f"\n✓ Retraining complete! New version: {new_version}")
        
        return True
    
    def automated_retraining_check(self):
        """Check if retraining is needed and execute if necessary"""
        
        print("\n" + "="*80)
        print("AUTOMATED RETRAINING CHECK")
        print("="*80)
        
        # Collect recent data
        new_data = self.collect_new_data(days=7)
        
        if len(new_data) == 0:
            print("\n✗ No new data available for drift detection")
            return
        
        # Detect drift
        drift_summary = self.drift_detector.detect_data_drift(new_data)
        
        # Check if retraining is needed
        should_retrain = self.drift_detector.should_retrain(drift_summary)
        
        if should_retrain:
            print("\n🚀 Initiating automated retraining...")
            success = self.retrain_models(new_data, incremental=False)
            
            if success:
                print("\n✓ Automated retraining completed successfully!")
            else:
                print("\n✗ Automated retraining failed")
        else:
            print("\n✓ Models are performing well, no retraining needed")
        
        print("="*80 + "\n")


if __name__ == "__main__":
    retrainer = ModelRetrainer()
    retrainer.automated_retraining_check()