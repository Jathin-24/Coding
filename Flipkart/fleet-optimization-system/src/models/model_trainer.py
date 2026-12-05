"""
Model Training Pipeline
Author: Jathin Lalith Dachepalli
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.incident_predictor import IncidentPredictor
from utils.logger import setup_logger

logger = setup_logger('model_trainer')


class ModelTrainer:
    """Complete training pipeline"""
    
    def __init__(self):
        self.predictor = IncidentPredictor()
        
    def load_and_prepare_data(self, data_path: str = 'data/processed/training_data.csv'):
        """Load and split data"""
        
        logger.info(f"Loading data from {data_path}")
        df = pd.read_csv(data_path)
        
        logger.info(f"Dataset shape: {df.shape}")
        logger.info(f"Incident rate: {df['incident_occurred'].mean():.2%}")
        
        # Split data
        train_df, temp_df = train_test_split(
            df, test_size=0.3, random_state=42, stratify=df['incident_occurred']
        )
        val_df, test_df = train_test_split(
            temp_df, test_size=0.5, random_state=42, stratify=temp_df['incident_occurred']
        )
        
        logger.info(f"Train size: {len(train_df)}")
        logger.info(f"Validation size: {len(val_df)}")
        logger.info(f"Test size: {len(test_df)}")
        
        # Preprocess
        logger.info("Preprocessing data...")
        X_train, y_train = self.predictor.preprocess_data(train_df, fit=True)
        X_val, y_val = self.predictor.preprocess_data(val_df, fit=False)
        X_test, y_test = self.predictor.preprocess_data(test_df, fit=False)
        
        return X_train, y_train, X_val, y_val, X_test, y_test
    
    def train(self):
        """Execute full training pipeline"""
        
        logger.info("Starting model training pipeline")
        
        # Load data
        X_train, y_train, X_val, y_val, X_test, y_test = self.load_and_prepare_data()
        
        # Train models
        self.predictor.train_all_models(X_train, y_train, X_val, y_val)
        
        # Save models
        self.predictor.save_models(version='v1')
        
        logger.info("Training pipeline completed successfully!")
        
        return self.predictor


if __name__ == "__main__":
    trainer = ModelTrainer()
    predictor = trainer.train()