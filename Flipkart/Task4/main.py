import argparse
import os
import sys

def main():
    parser = argparse.ArgumentParser(description="Task 4: Fleet Optimization System")
    parser.add_argument('mode', choices=['train', 'dashboard', 'optimize'], help="Mode to run the system in")
    
    args = parser.parse_args()
    
    if args.mode == 'train':
        print("Starting Model Training...")
        from src.model_training import train_incident_model
        train_incident_model()
        
    elif args.mode == 'dashboard':
        print("Launching Dashboard...")
        os.system("streamlit run dashboard/app.py")
        
    elif args.mode == 'optimize':
        print("Running Optimization Demo...")
        from src.optimizer import FleetOptimizer
        opt = FleetOptimizer()
        # Demo data
        result = opt.optimize_routes([(0,0), (0,0), (0,0), (0,0)], [(1,1), (2,2)])
        print("Optimization Result:", result)

if __name__ == "__main__":
    main()
