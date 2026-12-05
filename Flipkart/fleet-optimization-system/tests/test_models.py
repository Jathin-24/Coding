"""
Unit Tests for ML Models
Author: Jathin Lalith Dachepalli
"""

import unittest
import numpy as np
import pandas as pd
import sys
sys.path.append('..')

from src.models.incident_predictor import IncidentPredictor
from src.models.model_evaluator import ModelEvaluator


class TestIncidentPredictor(unittest.TestCase):
    """Test cases for IncidentPredictor"""
    
    @classmethod
    def setUpClass(cls):
        """Set up test fixtures"""
        cls.predictor = IncidentPredictor()
        
        # Create sample data
        cls.sample_data = pd.DataFrame({
            'vehicle_id': ['VEH_001', 'VEH_002', 'VEH_003'],
            'timestamp': pd.date_range('2024-01-01', periods=3),
            'latitude': [12.9716, 13.0358, 12.8716],
            'longitude': [77.5946, 77.5970, 77.4946],
            'speed_kmh': [50.0, 60.0, 40.0],
            'engine_temp_celsius': [85.0, 90.0, 88.0],
            'rpm': [2000.0, 2500.0, 2200.0],
            'harsh_braking_count': [2, 3, 1],
            'harsh_acceleration_count': [1, 2, 1],
            'idle_time_mins': [5, 10, 7],
            'weather': ['Clear', 'Rain', 'Clear'],
            'road_type': ['Highway', 'Urban', 'Highway'],
            'traffic_index': [0.3, 0.7, 0.4],
            'hour': [10, 14, 16],
            'day_of_week': [1, 2, 3],
            'is_peak_hour': [0, 0, 1],
            'incident_history_score': [0.2, 0.5, 0.3],
            'incident_occurred': [0, 1, 0]
        })
    
    def test_preprocessing(self):
        """Test data preprocessing"""
        X, y = self.predictor.preprocess_data(self.sample_data, fit=True)
        
        # Check output shapes
        self.assertEqual(X.shape[0], 3)
        self.assertEqual(len(y), 3)
        
        # Check no NaN values
        self.assertFalse(np.isnan(X).any())
    
    def test_model_building(self):
        """Test model building"""
        rf_model = self.predictor.build_random_forest()
        xgb_model = self.predictor.build_xgboost()
        cb_model = self.predictor.build_catboost()
        
        self.assertIsNotNone(rf_model)
        self.assertIsNotNone(xgb_model)
        self.assertIsNotNone(cb_model)
    
    def test_lstm_building(self):
        """Test LSTM model building"""
        lstm_model = self.predictor.build_lstm(input_shape=(10, 20))
        self.assertIsNotNone(lstm_model)
    
    def test_sequence_preparation(self):
        """Test sequence preparation for LSTM"""
        X = np.random.rand(100, 20)
        y = np.random.randint(0, 2, 100)
        
        X_seq, y_seq = self.predictor.prepare_sequences(X, y, sequence_length=10)
        
        self.assertEqual(X_seq.shape[0], 90)  # 100 - 10
        self.assertEqual(X_seq.shape[1], 10)
        self.assertEqual(X_seq.shape[2], 20)


class TestModelEvaluator(unittest.TestCase):
    """Test cases for ModelEvaluator"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.evaluator = ModelEvaluator()
        
        # Create sample predictions
        np.random.seed(42)
        self.y_true = np.random.randint(0, 2, 100)
        self.y_pred_proba = np.random.rand(100)
    
    def test_evaluation_metrics(self):
        """Test evaluation metrics computation"""
        metrics = self.evaluator.evaluate_model(
            self.y_true, self.y_pred_proba, 'test_model'
        )
        
        # Check all metrics are present
        self.assertIn('accuracy', metrics)
        self.assertIn('precision', metrics)
        self.assertIn('recall', metrics)
        self.assertIn('f1_score', metrics)
        self.assertIn('roc_auc', metrics)
        self.assertIn('false_negative_rate', metrics)
        
        # Check metrics are in valid range [0, 1]
        for key in ['accuracy', 'precision', 'recall', 'f1_score', 'roc_auc']:
            self.assertGreaterEqual(metrics[key], 0)
            self.assertLessEqual(metrics[key], 1)


if __name__ == '__main__':
    unittest.main()