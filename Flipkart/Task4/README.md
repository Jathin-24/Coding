# AI-Powered Fleet Optimization & Road Incident Prediction

## Project Overview
This project is an end-to-end Machine Learning system developed for **Smart Transportation**. It focuses on optimizing fleet scheduling, predicting road incidents in real-time, and dynamically rerouting vehicles to ensure safety and efficiency.

### Key Features
1. **Real-Time Data Integration**: Simulates live GPS, weather, and traffic data.
2. **Incident Prediction**: Uses advanced ML models (Random Forest, XGBoost, CatBoost, LSTM) to predict accidents and breakdowns.
3. **Fleet Scheduling**: Optimizes delivery routes using Google OR-Tools.
4. **Dynamic Rerouting**: Automatically suggests safer routes during disruptions.
5. **Monitoring Dashboard**: A comprehensive Streamlit dashboard for real-time tracking and analytics.

---

## Project Structure
```
Task-4/
├── data/                   # Data storage (simulated and processed)
├── models/                 # Trained ML models
├── src/                    # Source code for core logic
│   ├── data_generator.py   # Real-time data simulation
│   ├── predictor.py        # ML prediction system
│   ├── optimizer.py        # Fleet scheduling & routing
│   └── utils.py            # Utility functions
├── dashboard/              # Streamlit dashboard files
│   └── app.py              # Main dashboard application
├── notebooks/              # Jupyter notebooks for experimentation
├── requirements.txt        # Project dependencies
└── README.md               # Project documentation
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- Recommended: Create a virtual environment

### Installation
1. Clone the repository (or extract the project files).
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Running the Application
1. **Start the Dashboard**:
   ```bash
   streamlit run dashboard/app.py
   ```
   This will launch the application in your browser, showing live tracking and predictions.

## Methodology

### 1. Data Generation
We simulate a Kafka-like stream of vehicle data including:
- GPS Coordinates (`lat`, `lon`)
- Speed, Engine Health, Fuel Level
- Weather & Traffic Conditions

### 2. Machine Learning Models
We employ an ensemble of models to predict incident risk:
- **Random Forest & XGBoost**: For tabular data (traffic, weather, vehicle status).
- **LSTM**: For sequential pattern recognition (driving behavior).

### 3. Optimization
We use **Google OR-Tools** to solve the Vehicle Routing Problem (VRP), minimizing total distance and time while respecting time windows and capacity.

## Future Scope
- Integration with live hardware sensors (IoT).
- Deployment on cloud platforms (AWS/GCP).
- Full MLOps pipeline with automated retraining (Airflow/MLflow).

---
**Author**: JATHIN LALITH DACHEPALLI
**Internship**: Flipkart Pvt Ltd
**Task**: 4
