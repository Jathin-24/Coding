"""
Incident Prediction Models
Multiple ML algorithms for route incident prediction
Author: Jathin Lalith Dachepalli
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from xgboost import XGBClassifier
from catboost import CatBoostClassifier
from tensorflow import keras
from tensorflow.keras import layers
from typing import Dict, List, Tuple
import pickle
import json
import yaml
from datetime import datetime


class IncidentPredictor:
    """Ensemble of models for incident prediction"""
    
    def __init__(self, config_path: str = 'config.yaml'):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.models = {}
        self.encoders = {}
        self.scaler = StandardScaler()
        self.feature_columns = None
        self.categorical_features = ['weather', 'road_type']
        
    def preprocess_data(self, df: pd.DataFrame, 
                       fit: bool = False) -> Tuple[np.ndarray, np.ndarray]:
        """Preprocess data for model training"""
        
        df = df.copy()
        
        # Feature engineering
        df['speed_category'] = pd.cut(df['speed_kmh'], 
                                      bins=[0, 20, 40, 60, 80, 120],
                                      labels=['very_slow', 'slow', 'medium', 
                                             'fast', 'very_fast'])
        
        df['engine_temp_category'] = pd.cut(df['engine_temp_celsius'],
                                           bins=[0, 80, 90, 100, 120],
                                           labels=['cold', 'normal', 'warm', 'hot'])
        
        # Time-based features
        df['is_night'] = df['hour'].apply(lambda x: 1 if x < 6 or x > 20 else 0)
        df['is_weekend'] = df['day_of_week'].apply(lambda x: 1 if x >= 5 else 0)
        
        # Driver behavior score
        df['driver_behavior_score'] = (
            df['harsh_braking_count'] * 2 + 
            df['harsh_acceleration_count'] * 2 + 
            df['idle_time_mins'] * 0.5
        )
        
        # Interaction features
        df['speed_x_traffic'] = df['speed_kmh'] * df['traffic_index']
        df['temp_x_speed'] = df['engine_temp_celsius'] * df['speed_kmh']
        
        # Encode categorical variables
        categorical_cols = ['weather', 'road_type', 'speed_category', 
                          'engine_temp_category']
        
        for col in categorical_cols:
            if fit:
                self.encoders[col] = LabelEncoder()
                df[f'{col}_encoded'] = self.encoders[col].fit_transform(df[col])
            else:
                if col in self.encoders:
                    df[f'{col}_encoded'] = self.encoders[col].transform(df[col])
        
        # Select features for modeling
        feature_cols = [
            'speed_kmh', 'engine_temp_celsius', 'rpm',
            'harsh_braking_count', 'harsh_acceleration_count', 'idle_time_mins',
            'traffic_index', 'hour', 'day_of_week', 'is_peak_hour',
            'incident_history_score', 'is_night', 'is_weekend',
            'driver_behavior_score', 'speed_x_traffic', 'temp_x_speed',
            'weather_encoded', 'road_type_encoded', 
            'speed_category_encoded', 'engine_temp_category_encoded'
        ]
        
        # Store feature columns
        if fit:
            self.feature_columns = feature_cols
        
        X = df[feature_cols].values
        
        # Scale features
        if fit:
            X = self.scaler.fit_transform(X)
        else:
            X = self.scaler.transform(X)
        
        # Target variable
        if 'incident_occurred' in df.columns:
            y = df['incident_occurred'].values
            return X, y
        
        return X, None
    
    def build_random_forest(self) -> RandomForestClassifier:
        """Build Random Forest model"""
        
        rf_config = self.config['models']['random_forest']
        
        model = RandomForestClassifier(
            n_estimators=rf_config['n_estimators'],
            max_depth=rf_config['max_depth'],
            random_state=rf_config['random_state'],
            n_jobs=-1,
            class_weight='balanced',
            min_samples_split=10,
            min_samples_leaf=5
        )
        
        return model
    
    def build_xgboost(self) -> XGBClassifier:
        """Build XGBoost model"""
        
        xgb_config = self.config['models']['xgboost']
        
        model = XGBClassifier(
            n_estimators=xgb_config['n_estimators'],
            learning_rate=xgb_config['learning_rate'],
            max_depth=xgb_config['max_depth'],
            random_state=xgb_config['random_state'],
            n_jobs=-1,
            scale_pos_weight=2,  # Handle imbalanced data
            eval_metric='logloss'
        )
        
        return model
    
    def build_catboost(self) -> CatBoostClassifier:
        """Build CatBoost model"""
        
        cb_config = self.config['models']['catboost']
        
        model = CatBoostClassifier(
            iterations=cb_config['iterations'],
            learning_rate=cb_config['learning_rate'],
            depth=cb_config['depth'],
            random_state=cb_config['random_state'],
            verbose=False,
            auto_class_weights='Balanced'
        )
        
        return model
    
    def build_lstm(self, input_shape: Tuple) -> keras.Model:
        """Build LSTM model for sequence prediction"""
        
        lstm_config = self.config['models']['lstm']
        
        model = keras.Sequential([
            layers.LSTM(
                lstm_config['units'],
                input_shape=input_shape,
                return_sequences=True
            ),
            layers.Dropout(lstm_config['dropout']),
            
            layers.LSTM(lstm_config['units'] // 2),
            layers.Dropout(lstm_config['dropout']),
            
            layers.Dense(64, activation='relu'),
            layers.Dropout(0.3),
            
            layers.Dense(32, activation='relu'),
            layers.Dense(1, activation='sigmoid')
        ])
        
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss='binary_crossentropy',
            metrics=['accuracy', keras.metrics.AUC(name='auc')]
        )
        
        return model
    
    def prepare_sequences(self, X: np.ndarray, y: np.ndarray, 
                         sequence_length: int = 10) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare sequences for LSTM"""
        
        X_seq, y_seq = [], []
        
        for i in range(len(X) - sequence_length):
            X_seq.append(X[i:i+sequence_length])
            y_seq.append(y[i+sequence_length])
        
        return np.array(X_seq), np.array(y_seq)
    
    def train_all_models(self, X_train: np.ndarray, y_train: np.ndarray,
                        X_val: np.ndarray, y_val: np.ndarray):
        """Train all models"""
        
        print("\n=== Training Incident Prediction Models ===\n")
        
        # 1. Random Forest
        print("1. Training Random Forest...")
        rf_model = self.build_random_forest()
        rf_model.fit(X_train, y_train)
        self.models['random_forest'] = rf_model
        
        val_score = rf_model.score(X_val, y_val)
        print(f"   ✓ Random Forest trained. Validation accuracy: {val_score:.4f}\n")
        
        # 2. XGBoost
        print("2. Training XGBoost...")
        xgb_model = self.build_xgboost()
        xgb_model.fit(
            X_train, y_train,
            eval_set=[(X_val, y_val)],
            verbose=False
        )
        self.models['xgboost'] = xgb_model
        
        val_score = xgb_model.score(X_val, y_val)
        print(f"   ✓ XGBoost trained. Validation accuracy: {val_score:.4f}\n")
        
        # 3. CatBoost
        print("3. Training CatBoost...")
        cb_model = self.build_catboost()
        cb_model.fit(
            X_train, y_train,
            eval_set=(X_val, y_val),
            verbose=False
        )
        self.models['catboost'] = cb_model
        
        val_score = cb_model.score(X_val, y_val)
        print(f"   ✓ CatBoost trained. Validation accuracy: {val_score:.4f}\n")
        
        # 4. LSTM
        print("4. Training LSTM...")
        sequence_length = self.config['models']['lstm']['sequence_length']
        
        # Prepare sequences
        X_train_seq, y_train_seq = self.prepare_sequences(
            X_train, y_train, sequence_length
        )
        X_val_seq, y_val_seq = self.prepare_sequences(
            X_val, y_val, sequence_length
        )
        
        lstm_model = self.build_lstm(
            input_shape=(sequence_length, X_train.shape[1])
        )
        
        history = lstm_model.fit(
            X_train_seq, y_train_seq,
            validation_data=(X_val_seq, y_val_seq),
            epochs=self.config['models']['lstm']['epochs'],
            batch_size=self.config['models']['lstm']['batch_size'],
            verbose=0
        )
        
        self.models['lstm'] = lstm_model
        
        final_val_acc = history.history['val_accuracy'][-1]
        print(f"   ✓ LSTM trained. Validation accuracy: {final_val_acc:.4f}\n")
        
        print("=== All Models Trained Successfully! ===\n")
    
    def predict_ensemble(self, X: np.ndarray) -> np.ndarray:
        """Ensemble prediction from all models"""
        
        predictions = []
        
        # Random Forest
        if 'random_forest' in self.models:
            rf_pred = self.models['random_forest'].predict_proba(X)[:, 1]
            predictions.append(rf_pred)
        
        # XGBoost
        if 'xgboost' in self.models:
            xgb_pred = self.models['xgboost'].predict_proba(X)[:, 1]
            predictions.append(xgb_pred)
        
        # CatBoost
        if 'catboost' in self.models:
            cb_pred = self.models['catboost'].predict_proba(X)[:, 1]
            predictions.append(cb_pred)
        
        # LSTM (requires sequences, so we'll use last prediction for each point)
        if 'lstm' in self.models:
            sequence_length = self.config['models']['lstm']['sequence_length']
            if len(X) >= sequence_length:
                X_seq, _ = self.prepare_sequences(
                    X, np.zeros(len(X)), sequence_length
                )
                lstm_pred = self.models['lstm'].predict(X_seq, verbose=0).flatten()
                
                # Pad to match length
                lstm_pred_full = np.zeros(len(X))
                lstm_pred_full[sequence_length:] = lstm_pred
                lstm_pred_full[:sequence_length] = lstm_pred[0]
                
                predictions.append(lstm_pred_full)
        
        # Weighted ensemble (you can adjust weights)
        weights = [0.25, 0.25, 0.25, 0.25]
        ensemble_pred = np.average(predictions, axis=0, weights=weights[:len(predictions)])
        
        return ensemble_pred
    
    def save_models(self, version: str = 'v1'):
        """Save all trained models"""
        
        print("\n=== Saving Models ===\n")
        
        # Save sklearn-based models
        for model_name in ['random_forest', 'xgboost', 'catboost']:
            if model_name in self.models:
                filename = f'models/saved_models/{model_name}_{version}.pkl'
                with open(filename, 'wb') as f:
                    pickle.dump(self.models[model_name], f)
                print(f"✓ Saved {model_name}")
        
        # Save LSTM
        if 'lstm' in self.models:
            filename = f'models/saved_models/lstm_{version}.h5'
            self.models['lstm'].save(filename)
            print(f"✓ Saved LSTM")
        
        # Save preprocessors
        with open(f'models/saved_models/scaler_{version}.pkl', 'wb') as f:
            pickle.dump(self.scaler, f)
        
        with open(f'models/saved_models/encoders_{version}.pkl', 'wb') as f:
            pickle.dump(self.encoders, f)
        
        with open(f'models/saved_models/feature_columns_{version}.pkl', 'wb') as f:
            pickle.dump(self.feature_columns, f)
        
        print(f"✓ Saved preprocessors\n")
        
        # Update version file
        version_info = {
            'version': version,
            'timestamp': datetime.now().isoformat(),
            'models': list(self.models.keys())
        }
        
        with open('models/model_versions.json', 'w') as f:
            json.dump(version_info, f, indent=2)
        
        print("=== All Models Saved Successfully! ===\n")
    
    def load_models(self, version: str = 'v1'):
        """Load pre-trained models"""
        
        print(f"\n=== Loading Models (Version: {version}) ===\n")
        
        # Load sklearn-based models
        for model_name in ['random_forest', 'xgboost', 'catboost']:
            try:
                filename = f'models/saved_models/{model_name}_{version}.pkl'
                with open(filename, 'rb') as f:
                    self.models[model_name] = pickle.load(f)
                print(f"✓ Loaded {model_name}")
            except FileNotFoundError:
                print(f"✗ {model_name} not found")
        
        # Load LSTM
        try:
            filename = f'models/saved_models/lstm_{version}.h5'
            self.models['lstm'] = keras.models.load_model(filename)
            print(f"✓ Loaded LSTM")
        except:
            print(f"✗ LSTM not found")
        
        # Load preprocessors
        with open(f'models/saved_models/scaler_{version}.pkl', 'rb') as f:
            self.scaler = pickle.load(f)
        
        with open(f'models/saved_models/encoders_{version}.pkl', 'rb') as f:
            self.encoders = pickle.load(f)
        
        with open(f'models/saved_models/feature_columns_{version}.pkl', 'rb') as f:
            self.feature_columns = pickle.load(f)
        
        print(f"✓ Loaded preprocessors\n")
        print("=== Models Loaded Successfully! ===\n")