"""
Main System Integration Script
Runs the complete Fleet Optimization System
Author: Jathin Lalith Dachepalli
"""

import argparse
import sys
import os

# Add directories to Python path
current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(current_dir, 'src'))
sys.path.insert(0, current_dir)

from data_generation.synthetic_data_creator import SyntheticDataGenerator
from data_generation.stream_generator import RealTimeStreamGenerator
from models.model_trainer import ModelTrainer
from models.incident_predictor import IncidentPredictor
from models.model_evaluator import ModelEvaluator
from optimization.fleet_scheduler import FleetScheduler
from routing.dynamic_router import DynamicRouter
from mlops.drift_detector import DriftDetector
from mlops.model_retrainer import ModelRetrainer
from mlops.version_manager import VersionManager

import pandas as pd
import numpy as np


class FleetOptimizationSystem:
    """Main system orchestrator"""
    
    def __init__(self):
        print("\n" + "="*80)
        print(" "*20 + "FLEET OPTIMIZATION SYSTEM")
        print(" "*15 + "AI-Powered Smart Transportation")
        print("="*80 + "\n")
        
        self.data_generator = SyntheticDataGenerator()
        self.stream_generator = RealTimeStreamGenerator()
        self.trainer = ModelTrainer()
        self.predictor = IncidentPredictor()
        self.evaluator = ModelEvaluator()
        self.scheduler = FleetScheduler()
        self.router = DynamicRouter()
        self.drift_detector = DriftDetector()
        self.retrainer = ModelRetrainer()
        self.version_manager = VersionManager()
    
    def setup_directories(self):
        """Create necessary directories"""
        
        directories = [
            'data/raw', 'data/processed', 'data/streams',
            'models/saved_models', 'logs', 'dashboard/assets'
        ]
        
        for directory in directories:
            os.makedirs(directory, exist_ok=True)
        
        print("✓ Directory structure created\n")
    
    def generate_data(self):
        """Generate all required datasets"""
        
        print("\n" + "="*80)
        print("STEP 1: DATA GENERATION")
        print("="*80 + "\n")
        
        self.data_generator.save_all_data()
    
    def train_models(self):
        """Train all ML models"""
        
        print("\n" + "="*80)
        print("STEP 2: MODEL TRAINING")
        print("="*80 + "\n")
        
        self.trainer.train()
    
    def evaluate_models(self):
        """Evaluate trained models"""
        
        print("\n" + "="*80)
        print("STEP 3: MODEL EVALUATION")
        print("="*80 + "\n")
        
        # Load test data
        df = pd.read_csv('data/processed/training_data.csv')
        test_df = df.sample(n=min(5000, len(df)), random_state=42)
        
        # Load models
        self.predictor.load_models(version='v1')
        
        # Preprocess
        X_test, y_test = self.predictor.preprocess_data(test_df, fit=False)
        
        # Predict
        y_pred_proba = self.predictor.predict_ensemble(X_test)
        
        # Evaluate
        metrics = self.evaluator.evaluate_model(
            y_test, y_pred_proba, 'ensemble_model'
        )
        
        self.evaluator.print_evaluation('ensemble_model')
        self.evaluator.plot_confusion_matrix(y_test, (y_pred_proba >= 0.5).astype(int), 
                                             'ensemble_model')
        self.evaluator.plot_roc_curve(y_test, y_pred_proba, 'ensemble_model')
    
    def test_optimization(self):
        """Test fleet optimization"""
        
        print("\n" + "="*80)
        print("STEP 4: FLEET OPTIMIZATION TEST")
        print("="*80 + "\n")
        
        # Create sample tasks
        tasks = []
        for i in range(20):
            task = {
                'task_id': f'TASK_{i+1:03d}',
                'destination_lat': np.random.uniform(12.8, 13.2),
                'destination_lon': np.random.uniform(77.4, 77.8),
                'weight_kg': np.random.randint(100, 800),
                'time_window_start': 0,
                'time_window_end': 24*60
            }
            tasks.append(task)
        
        # Load vehicles
        try:
            vehicles_df = pd.read_csv('data/raw/vehicle_data.csv')
            vehicles = vehicles_df.head(10).to_dict('records')
        except FileNotFoundError:
            print("⚠️  Vehicle data not found, skipping optimization test")
            return
        
        # Solve VRP
        solution = self.scheduler.solve_vrp(tasks, vehicles)
        
        if solution:
            self.scheduler.print_routes(solution)
    
    def test_routing(self):
        """Test dynamic routing"""
        
        print("\n" + "="*80)
        print("STEP 5: DYNAMIC ROUTING TEST")
        print("="*80 + "\n")
        
        # Simulate a vehicle needing rerouting
        current_location = (12.9716, 77.5946)  # Bangalore center
        destination = (13.0358, 77.5970)  # North Bangalore
        incident_location = (13.0037, 77.5749)  # Midpoint incident
        
        incident_probability = 0.85  # High risk
        
        # Trigger reroute
        reroute_result = self.router.trigger_reroute(
            vehicle_id='VEH_001',
            incident_probability=incident_probability,
            current_location=current_location,
            destination=destination,
            incident_location=incident_location
        )
        
        if reroute_result:
            # Create map visualization
            self.router.create_route_map(reroute_result)
    
    def setup_baseline(self):
        """Setup baseline for drift detection"""
        
        print("\n" + "="*80)
        print("STEP 6: BASELINE SETUP")
        print("="*80 + "\n")
        
        try:
            df = pd.read_csv('data/processed/training_data.csv')
            self.drift_detector.compute_baseline_statistics(df)
        except FileNotFoundError:
            print("⚠️  Training data not found, skipping baseline setup")
    
    def run_full_pipeline(self):
        """Run the complete system pipeline"""
        
        self.setup_directories()
        self.generate_data()
        self.train_models()
        self.evaluate_models()
        self.test_optimization()
        self.test_routing()
        self.setup_baseline()
        
        print("\n" + "="*80)
        print(" "*25 + "✓ SYSTEM READY!")
        print("="*80 + "\n")
        
        print("Next steps:")
        print("  1. Run dashboard: streamlit run dashboard/app.py")
        print("  2. Start real-time streaming: python src/data_generation/stream_generator.py")
        print("  3. Monitor drift: python mlops/drift_detector.py")
        print("  4. Start MLOps scheduler: python mlops/scheduler.py")
        print("\n")


def main():
    parser = argparse.ArgumentParser(
        description='Fleet Optimization System - Main Control'
    )
    
    parser.add_argument(
        '--mode',
        type=str,
        choices=['full', 'data', 'train', 'evaluate', 'optimize', 'route', 'dashboard'],
        default='full',
        help='Execution mode'
    )
    
    args = parser.parse_args()
    
    system = FleetOptimizationSystem()
    
    if args.mode == 'full':
        system.run_full_pipeline()
    elif args.mode == 'data':
        system.setup_directories()
        system.generate_data()
    elif args.mode == 'train':
        system.train_models()
    elif args.mode == 'evaluate':
        system.evaluate_models()
    elif args.mode == 'optimize':
        system.test_optimization()
    elif args.mode == 'route':
        system.test_routing()
    elif args.mode == 'dashboard':
        print("\nStarting dashboard...")
        print("Run: streamlit run dashboard/app.py")


if __name__ == "__main__":
    main()