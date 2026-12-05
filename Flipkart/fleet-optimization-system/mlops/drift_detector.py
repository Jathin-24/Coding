"""
Model Drift Detection
Monitors data and model performance drift
Author: Jathin Lalith Dachepalli
"""

import numpy as np
import pandas as pd
from scipy import stats
from sklearn.metrics import accuracy_score, roc_auc_score
from typing import Dict, List, Tuple
import json
from datetime import datetime
import yaml


class DriftDetector:
    """Detect data drift and model performance degradation"""
    
    def __init__(self, config_path: str = 'config.yaml'):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.drift_threshold = self.config['mlops']['drift_threshold']
        self.baseline_stats = None
        self.drift_history = []
    
    def compute_baseline_statistics(self, df: pd.DataFrame) -> Dict:
        """Compute baseline statistics for reference data"""
        
        print("\n📊 Computing baseline statistics...")
        
        numeric_columns = df.select_dtypes(include=[np.number]).columns
        
        stats_dict = {}
        
        for col in numeric_columns:
            stats_dict[col] = {
                'mean': float(df[col].mean()),
                'std': float(df[col].std()),
                'min': float(df[col].min()),
                'max': float(df[col].max()),
                'median': float(df[col].median()),
                'q25': float(df[col].quantile(0.25)),
                'q75': float(df[col].quantile(0.75))
            }
        
        self.baseline_stats = {
            'computed_at': datetime.now().isoformat(),
            'num_samples': len(df),
            'features': stats_dict
        }
        
        # Save baseline
        with open('models/baseline_stats.json', 'w') as f:
            json.dump(self.baseline_stats, f, indent=2)
        
        print(f"✓ Baseline computed for {len(stats_dict)} features")
        print(f"  Samples: {len(df)}")
        
        return self.baseline_stats
    
    def load_baseline_statistics(self):
        """Load previously computed baseline statistics"""
        
        try:
            with open('models/baseline_stats.json', 'r') as f:
                self.baseline_stats = json.load(f)
            print("✓ Baseline statistics loaded")
            return True
        except FileNotFoundError:
            print("✗ No baseline statistics found. Please compute baseline first.")
            return False
    
    def detect_feature_drift(self, current_df: pd.DataFrame, 
                            feature: str) -> Dict:
        """Detect drift in a single feature using statistical tests"""
        
        if self.baseline_stats is None:
            raise ValueError("Baseline statistics not available")
        
        if feature not in self.baseline_stats['features']:
            return {'drift_detected': False, 'reason': 'Feature not in baseline'}
        
        baseline = self.baseline_stats['features'][feature]
        current_values = current_df[feature].values
        
        # Remove NaN values
        current_values = current_values[~np.isnan(current_values)]
        
        if len(current_values) == 0:
            return {'drift_detected': False, 'reason': 'No valid values'}
        
        # Compute current statistics
        current_stats = {
            'mean': float(np.mean(current_values)),
            'std': float(np.std(current_values)),
            'median': float(np.median(current_values))
        }
        
        # Calculate drift metrics
        mean_diff = abs(current_stats['mean'] - baseline['mean']) / (baseline['std'] + 1e-10)
        
        # Kolmogorov-Smirnov test (comparing distributions)
        # Generate sample from baseline distribution
        baseline_sample = np.random.normal(
            baseline['mean'], 
            baseline['std'], 
            len(current_values)
        )
        
        ks_statistic, ks_pvalue = stats.ks_2samp(baseline_sample, current_values)
        
        # Drift detection criteria
        drift_detected = (mean_diff > self.drift_threshold) or (ks_pvalue < 0.05)
        
        result = {
            'feature': feature,
            'drift_detected': drift_detected,
            'mean_diff': float(mean_diff),
            'ks_statistic': float(ks_statistic),
            'ks_pvalue': float(ks_pvalue),
            'baseline_mean': baseline['mean'],
            'current_mean': current_stats['mean'],
            'baseline_std': baseline['std'],
            'current_std': current_stats['std']
        }
        
        return result
    
    def detect_data_drift(self, current_df: pd.DataFrame) -> Dict:
        """Detect drift across all features"""
        
        print("\n🔍 Detecting data drift...")
        
        if self.baseline_stats is None:
            if not self.load_baseline_statistics():
                raise ValueError("Cannot detect drift without baseline")
        
        drift_results = []
        features_with_drift = []
        
        numeric_columns = current_df.select_dtypes(include=[np.number]).columns
        
        for feature in numeric_columns:
            if feature in self.baseline_stats['features']:
                result = self.detect_feature_drift(current_df, feature)
                drift_results.append(result)
                
                if result['drift_detected']:
                    features_with_drift.append(feature)
                    print(f"  ⚠️  Drift detected in '{feature}'")
                    print(f"      Mean shift: {result['mean_diff']:.3f}")
                    print(f"      KS p-value: {result['ks_pvalue']:.4f}")
        
        drift_summary = {
            'timestamp': datetime.now().isoformat(),
            'total_features_checked': len(drift_results),
            'features_with_drift': len(features_with_drift),
            'drift_percentage': len(features_with_drift) / len(drift_results) * 100,
            'drifted_features': features_with_drift,
            'detailed_results': drift_results
        }
        
        # Log drift detection
        self.drift_history.append(drift_summary)
        
        # Save to file
        with open('logs/drift_detection.log', 'a') as f:
            f.write(json.dumps(drift_summary) + '\n')
        
        print(f"\n✓ Drift detection complete")
        print(f"  Features checked: {len(drift_results)}")
        print(f"  Features with drift: {len(features_with_drift)}")
        print(f"  Drift percentage: {drift_summary['drift_percentage']:.1f}%")
        
        return drift_summary
    
    def detect_model_performance_drift(self, y_true: np.ndarray, 
                                      y_pred: np.ndarray,
                                      y_pred_proba: np.ndarray,
                                      baseline_metrics: Dict = None) -> Dict:
        """Detect model performance degradation"""
        
        print("\n📉 Checking model performance drift...")
        
        # Compute current metrics
        current_metrics = {
            'accuracy': accuracy_score(y_true, y_pred),
            'roc_auc': roc_auc_score(y_true, y_pred_proba)
        }
        
        if baseline_metrics is None:
            # Load from file if available
            try:
                with open('models/baseline_performance.json', 'r') as f:
                    baseline_metrics = json.load(f)
            except FileNotFoundError:
                print("  ⚠️  No baseline performance metrics found")
                # Save current as baseline
                with open('models/baseline_performance.json', 'w') as f:
                    json.dump(current_metrics, f, indent=2)
                return {
                    'performance_drift_detected': False,
                    'reason': 'No baseline available, current metrics saved as baseline'
                }
        
        # Compare metrics
        accuracy_drop = baseline_metrics['accuracy'] - current_metrics['accuracy']
        auc_drop = baseline_metrics['roc_auc'] - current_metrics['roc_auc']
        
        # Drift detection (>5% drop in either metric)
        performance_drift = (accuracy_drop > 0.05) or (auc_drop > 0.05)
        
        result = {
            'timestamp': datetime.now().isoformat(),
            'performance_drift_detected': performance_drift,
            'baseline_accuracy': baseline_metrics['accuracy'],
            'current_accuracy': current_metrics['accuracy'],
            'accuracy_drop': accuracy_drop,
            'baseline_roc_auc': baseline_metrics['roc_auc'],
            'current_roc_auc': current_metrics['roc_auc'],
            'auc_drop': auc_drop
        }
        
        if performance_drift:
            print(f"  ⚠️  Performance drift detected!")
            print(f"      Accuracy drop: {accuracy_drop:.4f}")
            print(f"      ROC-AUC drop: {auc_drop:.4f}")
        else:
            print(f"  ✓ Model performance stable")
        
        # Log performance drift
        with open('logs/performance_drift.log', 'a') as f:
            f.write(json.dumps(result) + '\n')
        
        return result
    
    def should_retrain(self, drift_summary: Dict, 
                      performance_drift: Dict = None) -> bool:
        """Determine if model retraining is needed"""
        
        retrain_needed = False
        reasons = []
        
        # Check data drift
        if drift_summary['drift_percentage'] > 20:
            retrain_needed = True
            reasons.append(f"High data drift: {drift_summary['drift_percentage']:.1f}%")
        
        # Check performance drift
        if performance_drift and performance_drift['performance_drift_detected']:
            retrain_needed = True
            reasons.append("Model performance degradation detected")
        
        print(f"\n{'🔄 RETRAINING RECOMMENDED' if retrain_needed else '✓ NO RETRAINING NEEDED'}")
        if reasons:
            print("  Reasons:")
            for reason in reasons:
                print(f"    - {reason}")
        
        return retrain_needed


if __name__ == "__main__":
    # Example usage
    detector = DriftDetector()
    
    # Load training data for baseline
    df = pd.read_csv('data/processed/training_data.csv')
    detector.compute_baseline_statistics(df)