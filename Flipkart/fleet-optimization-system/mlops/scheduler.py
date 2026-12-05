"""
Automated Scheduling for MLOps Tasks
Author: Jathin Lalith Dachepalli
"""

import schedule
import time
from datetime import datetime
import sys
sys.path.append('..')

from mlops.model_retrainer import ModelRetrainer
from mlops.drift_detector import DriftDetector


class MLOpsScheduler:
    """Schedule automated MLOps tasks"""
    
    def __init__(self):
        self.retrainer = ModelRetrainer()
        self.drift_detector = DriftDetector()
    
    def weekly_retraining_check(self):
        """Weekly automated retraining check"""
        
        print(f"\n{'='*80}")
        print(f"SCHEDULED TASK: Weekly Retraining Check")
        print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"{'='*80}\n")
        
        self.retrainer.automated_retraining_check()
    
    def daily_drift_monitoring(self):
        """Daily drift monitoring"""
        
        print(f"\n{'='*80}")
        print(f"SCHEDULED TASK: Daily Drift Monitoring")
        print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"{'='*80}\n")
        
        try:
            new_data = self.retrainer.collect_new_data(days=1)
            if len(new_data) > 0:
                self.drift_detector.detect_data_drift(new_data)
            else:
                print("No new data available for drift monitoring")
        except Exception as e:
            print(f"Error during drift monitoring: {e}")
    
    def start_scheduler(self):
        """Start the automated scheduler"""
        
        print("\n🤖 Starting MLOps Scheduler...")
        print("  - Weekly retraining check: Every Monday at 02:00")
        print("  - Daily drift monitoring: Every day at 01:00")
        print("\nPress Ctrl+C to stop\n")
        
        # Schedule tasks
        schedule.every().monday.at("02:00").do(self.weekly_retraining_check)
        schedule.every().day.at("01:00").do(self.daily_drift_monitoring)
        
        # For testing, you can use:
        # schedule.every(10).seconds.do(self.daily_drift_monitoring)
        # schedule.every(30).seconds.do(self.weekly_retraining_check)
        
        # Run scheduler
        try:
            while True:
                schedule.run_pending()
                time.sleep(60)  # Check every minute
        except KeyboardInterrupt:
            print("\n\n✓ Scheduler stopped")


if __name__ == "__main__":
    scheduler = MLOpsScheduler()
    scheduler.start_scheduler()