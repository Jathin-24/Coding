"""
Model Evaluation and Metrics
Author: Jathin Lalith Dachepalli
"""

import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix, classification_report,
    roc_curve
)
import matplotlib.pyplot as plt
import seaborn as sns
from typing import Dict


class ModelEvaluator:
    """Comprehensive model evaluation"""
    
    def __init__(self):
        self.results = {}
    
    def evaluate_model(self, y_true: np.ndarray, y_pred_proba: np.ndarray,
                      model_name: str, threshold: float = 0.5) -> Dict:
        """Evaluate single model performance"""
        
        y_pred = (y_pred_proba >= threshold).astype(int)
        
        metrics = {
            'accuracy': accuracy_score(y_true, y_pred),
            'precision': precision_score(y_true, y_pred, zero_division=0),
            'recall': recall_score(y_true, y_pred, zero_division=0),
            'f1_score': f1_score(y_true, y_pred, zero_division=0),
            'roc_auc': roc_auc_score(y_true, y_pred_proba)
        }
        
        # Confusion matrix
        cm = confusion_matrix(y_true, y_pred)
        tn, fp, fn, tp = cm.ravel()
        
        metrics['true_negatives'] = int(tn)
        metrics['false_positives'] = int(fp)
        metrics['false_negatives'] = int(fn)
        metrics['true_positives'] = int(tp)
        
        # False negative rate (critical for safety)
        metrics['false_negative_rate'] = fn / (fn + tp) if (fn + tp) > 0 else 0
        
        self.results[model_name] = metrics
        
        return metrics
    
    def print_evaluation(self, model_name: str):
        """Print evaluation results"""
        
        if model_name not in self.results:
            print(f"No results for {model_name}")
            return
        
        metrics = self.results[model_name]
        
        print(f"\n{'='*60}")
        print(f"Model: {model_name}")
        print(f"{'='*60}")
        print(f"Accuracy:           {metrics['accuracy']:.4f}")
        print(f"Precision:          {metrics['precision']:.4f}")
        print(f"Recall:             {metrics['recall']:.4f}")
        print(f"F1-Score:           {metrics['f1_score']:.4f}")
        print(f"ROC-AUC:            {metrics['roc_auc']:.4f}")
        print(f"False Negative Rate: {metrics['false_negative_rate']:.4f}")
        print(f"\nConfusion Matrix:")
        print(f"  TN: {metrics['true_negatives']:>6}  FP: {metrics['false_positives']:>6}")
        print(f"  FN: {metrics['false_negatives']:>6}  TP: {metrics['true_positives']:>6}")
        print(f"{'='*60}\n")
    
    def plot_confusion_matrix(self, y_true: np.ndarray, y_pred: np.ndarray,
                             model_name: str):
        """Plot confusion matrix"""
        
        cm = confusion_matrix(y_true, y_pred)
        
        plt.figure(figsize=(8, 6))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
        plt.title(f'Confusion Matrix - {model_name}')
        plt.ylabel('True Label')
        plt.xlabel('Predicted Label')
        plt.savefig(f'logs/{model_name}_confusion_matrix.png', dpi=300, bbox_inches='tight')
        plt.close()
    
    def plot_roc_curve(self, y_true: np.ndarray, y_pred_proba: np.ndarray,
                      model_name: str):
        """Plot ROC curve"""
        
        fpr, tpr, _ = roc_curve(y_true, y_pred_proba)
        auc = roc_auc_score(y_true, y_pred_proba)
        
        plt.figure(figsize=(8, 6))
        plt.plot(fpr, tpr, label=f'{model_name} (AUC = {auc:.4f})')
        plt.plot([0, 1], [0, 1], 'k--', label='Random')
        plt.xlabel('False Positive Rate')
        plt.ylabel('True Positive Rate')
        plt.title(f'ROC Curve - {model_name}')
        plt.legend()
        plt.grid(True, alpha=0.3)
        plt.savefig(f'logs/{model_name}_roc_curve.png', dpi=300, bbox_inches='tight')
        plt.close()
    
    def compare_models(self):
        """Compare all evaluated models"""
        
        if not self.results:
            print("No models evaluated yet")
            return
        
        comparison_df = pd.DataFrame(self.results).T
        
        print("\n" + "="*80)
        print("MODEL COMPARISON")
        print("="*80)
        print(comparison_df[['accuracy', 'precision', 'recall', 'f1_score', 
                            'roc_auc', 'false_negative_rate']].to_string())
        print("="*80 + "\n")
        
        # Save to CSV
        comparison_df.to_csv('logs/model_comparison.csv')
        
        return comparison_df