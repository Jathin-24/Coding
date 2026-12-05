# 🚚 AI-Powered Fleet Optimization & Road Incident Prediction System

**Author:** Jathin Lalith Dachepalli  
**Organization:** Flipkart Pvt Ltd - Data Science Internship  
**Task:** Task-4  

---

## 📋 Project Overview

This is an **end-to-end enterprise-level ML system** for smart transportation and logistics that:

1. **Predicts potential route incidents** (accidents, breakdowns, slowdowns) using ensemble ML models
2. **Optimizes fleet scheduling & vehicle assignment** in real-time using Google OR-Tools
3. **Automatically re-routes vehicles** during disruptions using dynamic routing algorithms
4. **Monitors model performance** with automated drift detection and retraining

---

## 🎯 Key Features

### 1. Real-Time Data Processing
- Continuous GPS telemetry stream simulation
- Vehicle health metrics monitoring
- Driver behavior analysis
- Weather and traffic integration
- Historical incident database

### 2. Advanced ML Models
- **Random Forest Classifier** - Ensemble tree-based prediction
- **XGBoost** - Gradient boosting for high accuracy
- **CatBoost** - Categorical feature optimization
- **LSTM Neural Network** - Sequence-based temporal prediction

**Performance Metrics:**
- Precision, Recall, F1-Score
- ROC-AUC
- False Negative Rate (critical for safety)

### 3. Fleet Optimization Engine
- **Vehicle Routing Problem (VRP)** solver using Google OR-Tools
- Multi-constraint optimization:
  - Distance minimization
  - Driver shift limits
  - Vehicle capacity constraints
  - Time window compliance
  - Fuel cost optimization

### 4. Dynamic Routing System
- Real-time incident detection
- Automatic route recalculation
- Detour waypoint generation
- Interactive route visualization with Folium
- ETA updates

### 5. Real-Time Dashboard
Built with **Streamlit**, featuring:
- Live GPS vehicle tracking
- Incident probability heatmaps
- Traffic congestion visualization
- Fleet utilization metrics
- Driver behavior alerts
- Fuel consumption predictions

### 6. MLOps Pipeline
- **Automated drift detection** (data & model performance)
- **Weekly model retraining** with version control
- **Model versioning** and rollback capability
- **Performance monitoring** and logging
- **Scheduled tasks** for maintenance

---

## 🏗️ System Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    DATA LAYER                                │
│  • Real-time GPS Streams  • Vehicle Telemetry               │
│  • Weather API  • Traffic Data  • Historical Incidents      │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                  ML PREDICTION LAYER                         │
│  • Random Forest  • XGBoost  • CatBoost  • LSTM             │
│  • Ensemble Predictions  • Confidence Scoring               │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│              OPTIMIZATION & ROUTING LAYER                    │
│  • VRP Solver (OR-Tools)  • Dynamic Re-routing              │
│  • Cost Minimization  • Route Optimization                  │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                 VISUALIZATION LAYER                          │
│  • Streamlit Dashboard  • Real-time Maps  • Alerts          │
└─────────────────────────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    MLOPS LAYER                               │
│  • Drift Detection  • Auto Retraining  • Versioning         │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure
```
fleet-optimization-system/
│
├── data/                           # Data storage
│   ├── raw/                        # Raw datasets
│   ├── processed/                  # Processed training data
│   └── streams/                    # Real-time stream logs
│
├── src/                            # Source code
│   ├── data_generation/            # Data generation modules
│   │   ├── synthetic_data_creator.py
│   │   └── stream_generator.py
│   │
│   ├── models/                     # ML models
│   │   ├── incident_predictor.py
│   │   ├── model_trainer.py
│   │   └── model_evaluator.py
│   │
│   ├── optimization/               # Optimization algorithms
│   │   └── fleet_scheduler.py
│   │
│   ├── routing/                    # Dynamic routing
│   │   └── dynamic_router.py
│   │
│   └── utils/                      # Utilities
│       ├── config.py
│       └── logger.py
│
├── models/                         # Saved models
│   ├── saved_models/               # Model files
│   ├── baseline_stats.json
│   └── model_versions.json
│
├── mlops/                          # MLOps components
│   ├── drift_detector.py
│   ├── model_retrainer.py
│   ├── version_manager.py
│   └── scheduler.py
│
├── dashboard/                      # Dashboard application
│   └── app.py
│
├── logs/                           # System logs
│
├── tests/                          # Unit tests
│   ├── test_models.py
│   ├── test_optimization.py
│   └── test_routing.py
│
├── notebooks/                      # Jupyter notebooks
│
├── requirements.txt                # Dependencies
├── config.yaml                     # Configuration
├── run_system.py                   # Main execution script
└── README.md                       # Documentation
```

---

## 🚀 Installation & Setup

### Prerequisites
- Python 3.8+
- pip package manager
- 4GB+ RAM recommended

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd fleet-optimization-system
```

### Step 2: Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Mac/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Verify Installation
```bash
python -c "import sklearn, xgboost, catboost, tensorflow, ortools; print('All dependencies installed!')"
```

---

## 🎮 Usage Guide

### Quick Start - Run Full Pipeline
```bash
python run_system.py --mode full
```

This will:
1. ✅ Create directory structure
2. ✅ Generate synthetic data (50,000 samples)
3. ✅ Train all 4 ML models
4. ✅ Evaluate model performance
5. ✅ Test fleet optimization
6. ✅ Test dynamic routing
7. ✅ Setup drift detection baseline

### Individual Components

#### 1. Generate Data Only
```bash
python run_system.py --mode data
```

#### 2. Train Models Only
```bash
python run_system.py --mode train
```

#### 3. Evaluate Models
```bash
python run_system.py --mode evaluate
```

#### 4. Test Optimization
```bash
python run_system.py --mode optimize
```

#### 5. Test Routing
```bash
python run_system.py --mode route
```

### Launch Dashboard
```bash
streamlit run dashboard/app.py
```

Dashboard will open at: `http://localhost:8501`

### Start Real-Time Stream
```bash
python src/data_generation/stream_generator.py
```

### Monitor Drift
```bash
python mlops/drift_detector.py
```

### Start MLOps Scheduler
```bash
python mlops/scheduler.py
```

---

## 📊 Model Performance

### Ensemble Model Metrics (Expected)
- **Accuracy:** ~88-92%
- **Precision:** ~85-90%
- **Recall:** ~82-88%
- **F1-Score:** ~84-89%
- **ROC-AUC:** ~90-94%
- **False Negative Rate:** <15%

### Individual Model Performance
| Model | Accuracy | ROC-AUC | Training Time |
|-------|----------|---------|---------------|
| Random Forest | ~89% | ~91% | ~30s |
| XGBoost | ~90% | ~92% | ~45s |
| CatBoost | ~91% | ~93% | ~60s |
| LSTM | ~87% | ~89% | ~5min |

---

## 🔧 Configuration

Edit `config.yaml` to customize:
```yaml
# Model parameters
models:
  random_forest:
    n_estimators: 200
    max_depth: 15
  
  xgboost:
    n_estimators: 200
    learning_rate: 0.1
  
  # ... more configurations

# Optimization
optimization:
  max_vehicles: 50
  fuel_cost_per_km: 8.5
  
# Routing
routing:
  incident_threshold: 0.7
```

---

## 🧪 Testing

Run all tests:
```bash
python -m unittest discover tests/
```

Run specific test modules:
```bash
python -m unittest tests.test_models
python -m unittest tests.test_optimization
python -m unittest tests.test_routing
```

---

## 📈 Dashboard Features

### Live Monitoring
- **Active Vehicles:** Real-time count and status
- **Average Speed:** Fleet-wide speed monitoring
- **High Risk Vehicles:** Incident probability alerts
- **Fuel Levels:** Fuel consumption tracking
- **Fleet Efficiency:** Overall performance score

### Interactive Maps
- Live GPS tracking with color-coded risk levels
- Incident location markers
- Traffic heatmaps
- Route visualizations

### Analytics
- Incident probability distribution
- Engine temperature vs speed correlation
- Traffic index by vehicle
- Driver behavior analysis

---

## 🔄 MLOps Workflow

### Automated Tasks
1. **Daily Drift Monitoring** (01:00 AM)
   - Checks for data distribution changes
   - Monitors feature statistics
   - Logs drift events

2. **Weekly Model Retraining** (Monday 02:00 AM)
   - Collects last 7 days of data
   - Detects drift
   - Retrains if threshold exceeded
   - Versions new models
   - Updates production models

### Manual Operations
```bash
# Check for drift
python mlops/drift_detector.py

# Force retraining
python mlops/model_retrainer.py

# View version history
python mlops/version_manager.py

# Rollback to previous version
python -c "from mlops.version_manager import VersionManager; vm = VersionManager(); vm.rollback_version('v2')"
```

---

## 📝 Key Algorithms

### 1. Incident Prediction
- **Ensemble approach** combining 4 models
- **Weighted voting** with confidence scores
- **Sequence modeling** for temporal patterns

### 2. Fleet Optimization (VRP)
- **Google OR-Tools** constraint solver
- **Guided Local Search** metaheuristic
- **Capacity constraints** and time windows

### 3. Dynamic Routing
- **Haversine distance** for geo-calculations
- **Perpendicular offset** for detour generation
- **Point-to-line distance** for incident detection

### 4. Drift Detection
- **Kolmogorov-Smirnov test** for distribution comparison
- **Mean shift analysis** for feature drift
- **Performance degradation** monitoring

---

## 🎓 Learning Outcomes

This project demonstrates:
✅ End-to-end ML pipeline development
✅ Multiple model training and ensemble methods
✅ Optimization algorithms (VRP, routing)
✅ Real-time data streaming
✅ Interactive dashboard development
✅ MLOps best practices
✅ Production-ready code structure
✅ Comprehensive testing

---

## 🐛 Troubleshooting

### Common Issues

**1. Import Errors**
```bash
# Solution: Add to Python path
export PYTHONPATH="${PYTHONPATH}:$(pwd)"
```

**2. OR-Tools Installation Failed**
```bash
# Solution: Install build tools
pip install --upgrade pip setuptools wheel
pip install ortools
```

**3. TensorFlow/Keras Issues**
```bash
# Solution: Reinstall with specific version
pip uninstall tensorflow
pip install tensorflow==2.13.0
```

**4. Dashboard Not Loading**
```bash
# Solution: Check port availability
streamlit run dashboard/app.py --server.port 8502
```

---

## 📊 Sample Outputs

### Console Output Example
```
================================================================================
STEP 2: MODEL TRAINING
================================================================================

Loading data from data/processed/training_data.csv
Dataset shape: (50000, 18)
Incident rate: 25.43%
Train size: 35000
Validation size: 7500
Test size: 7500

=== Training Incident Prediction Models ===

1. Training Random Forest...
   ✓ Random Forest trained. Validation accuracy: 0.8923

2. Training XGBoost...
   ✓ XGBoost trained. Validation accuracy: 0.9045

3. Training CatBoost...
   ✓ CatBoost trained. Validation accuracy: 0.9112

4. Training LSTM...
   ✓ LSTM trained. Validation accuracy: 0.8756

=== All Models Trained Successfully! ===
```

---

## 🌟 Future Enhancements

- [ ] Integration with real GPS APIs
- [ ] Live weather API integration
- [ ] Multi-depot VRP optimization
- [ ] Deep reinforcement learning for routing
- [ ] Mobile app for drivers
- [ ] Advanced anomaly detection
- [ ] Predictive maintenance modules
- [ ] Cloud deployment (AWS/Azure/GCP)

---

## 📄 License

This project is part of an internship assignment for Flipkart Pvt Ltd.

---

## 👤 Author

**Jathin Lalith Dachepalli**  
Data Science Intern  
Flipkart Pvt Ltd, Bangalore

---

## 📧 Contact

For questions or support:
- Email: [Your Email]
- GitHub: [Your GitHub]

---

## 🙏 Acknowledgments

- **Flipkart Data Science Team** for the internship opportunity
- **Google OR-Tools** for optimization algorithms
- **Streamlit** for dashboard framework
- **Open-source ML community** for amazing libraries

---

**Built with ❤️ for Smart Transportation**