"""
Traffic Accident Severity Prediction System
Deployment using Streamlit
Author: Jathin Lalith Dachepalli
Task-3: Flipkart Internship - ML Domain
"""

import streamlit as st
import pandas as pd
import numpy as np
import pickle
import requests
from datetime import datetime
import plotly.graph_objects as go
import plotly.express as px

# Page configuration
st.set_page_config(
    page_title="Traffic Accident Severity Predictor",
    page_icon="🚗",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown("""
    <style>
    .main {
        background-color: #f5f7fa;
    }
    .stButton>button {
        background-color: #4CAF50;
        color: white;
        font-size: 18px;
        padding: 10px 24px;
        border-radius: 8px;
        border: none;
        width: 100%;
    }
    .stButton>button:hover {
        background-color: #45a049;
    }
    .prediction-box {
        padding: 20px;
        border-radius: 10px;
        margin: 10px 0;
        text-align: center;
    }
    .severity-1 {
        background-color: #d4edda;
        border: 2px solid #28a745;
    }
    .severity-2 {
        background-color: #fff3cd;
        border: 2px solid #ffc107;
    }
    .severity-3 {
        background-color: #f8d7da;
        border: 2px solid #dc3545;
    }
    .severity-4 {
        background-color: #f5c6cb;
        border: 2px solid #c82333;
    }
    </style>
""", unsafe_allow_html=True)

# Load models and encoders
@st.cache_resource
def load_models():
    """Load trained model, scaler, and encoders"""
    try:
        with open('models/best_model.pkl', 'rb') as f:
            model = pickle.load(f)
        with open('models/scaler.pkl', 'rb') as f:
            scaler = pickle.load(f)
        with open('models/label_encoders.pkl', 'rb') as f:
            label_encoders = pickle.load(f)
        with open('models/feature_names.pkl', 'rb') as f:
            feature_names = pickle.load(f)
        return model, scaler, label_encoders, feature_names
    except Exception as e:
        st.error(f"Error loading models: {e}")
        return None, None, None, None

# Weather API function (optional - requires API key)
def get_weather_data(city, api_key=None):
    """
    Fetch real-time weather data from OpenWeatherMap API
    Get free API key from: https://openweathermap.org/api
    """
    if api_key is None:
        return None
    
    try:
        url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&units=imperial"
        response = requests.get(url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            return {
                'temperature': data['main']['temp'],
                'humidity': data['main']['humidity'],
                'pressure': data['main']['pressure'] * 0.02953,  # Convert to inches
                'visibility': data.get('visibility', 10000) * 0.000621371,  # Convert to miles
                'wind_speed': data['wind']['speed'],
                'weather_condition': data['weather'][0]['main']
            }
    except:
        pass
    return None

# Helper functions
def get_season(month):
    """Get season from month"""
    if month in [12, 1, 2]:
        return 'Winter'
    elif month in [3, 4, 5]:
        return 'Spring'
    elif month in [6, 7, 8]:
        return 'Summer'
    else:
        return 'Fall'

def get_time_of_day(hour):
    """Get time of day from hour"""
    if 6 <= hour < 12:
        return 'Morning'
    elif 12 <= hour < 17:
        return 'Afternoon'
    elif 17 <= hour < 21:
        return 'Evening'
    else:
        return 'Night'

def categorize_distance(distance):
    """Categorize distance"""
    if distance <= 0.5:
        return 'Very_Short'
    elif distance <= 1:
        return 'Short'
    elif distance <= 2:
        return 'Medium'
    else:
        return 'Long'

def categorize_temperature(temp):
    """Categorize temperature"""
    if temp < 32:
        return 'Freezing'
    elif temp < 50:
        return 'Cold'
    elif temp < 70:
        return 'Moderate'
    elif temp < 90:
        return 'Warm'
    else:
        return 'Hot'

def get_severity_color(severity):
    """Get color based on severity"""
    colors = {1: '#28a745', 2: '#ffc107', 3: '#dc3545', 4: '#c82333'}
    return colors.get(severity, '#6c757d')

def get_severity_description(severity):
    """Get description for severity level"""
    descriptions = {
        1: "Minimal Impact - Short delay expected",
        2: "Moderate Impact - Some traffic delay",
        3: "Significant Impact - Considerable traffic delay",
        4: "Severe Impact - Long traffic delay expected"
    }
    return descriptions.get(severity, "Unknown")

# Main application
def main():
    # Header
    st.title("🚗 Traffic Accident Severity Prediction System")
    st.markdown("---")
    
    # Load models
    model, scaler, label_encoders, feature_names = load_models()
    
    if model is None:
        st.error("❌ Failed to load models. Please ensure all model files are in the 'models/' directory.")
        st.stop()
    
    # Sidebar - Information
    with st.sidebar:
        st.header("ℹ️ About")
        st.write("""
        This system predicts the severity of traffic accidents based on:
        - **Environmental conditions** (weather, visibility)
        - **Temporal factors** (time, day, season)
        - **Road infrastructure** (signals, junctions, etc.)
        - **Location details** (state, city)
        """)
        
        st.markdown("---")
        st.header("📊 Severity Levels")
        st.markdown("""
        - **Level 1**: Minimal impact (short delay)
        - **Level 2**: Moderate impact (some delay)
        - **Level 3**: Significant impact (considerable delay)
        - **Level 4**: Severe impact (long delay)
        """)
        
        st.markdown("---")
        st.info("💡 **Tip**: Use the weather API feature for real-time weather data!")
    
    # Main content
    col1, col2 = st.columns([2, 1])
    
    with col1:
        st.header("📝 Enter Accident Details")
        
        # Create tabs for different input sections
        tab1, tab2, tab3, tab4 = st.tabs(["🌍 Location & Time", "🌦️ Weather", "🛣️ Road Features", "📍 Additional"])
        
        with tab1:
            st.subheader("Location and Time Information")
            
            col_a, col_b = st.columns(2)
            with col_a:
                state = st.selectbox("State", options=['CA', 'TX', 'FL', 'NY', 'PA', 'NC', 'SC', 'VA', 'GA', 'OH', 'MI', 'TN', 'MO', 'LA', 'OR', 'WA', 'MN', 'CO', 'IL', 'MD', 'WI', 'IN', 'AZ', 'NJ', 'KY', 'AL', 'OK', 'UT', 'MA', 'NM', 'CT', 'IA', 'MS', 'AR', 'KS', 'NV', 'NE', 'ID', 'WV', 'DE', 'MT', 'WY', 'RI', 'SD', 'NH', 'ME', 'VT', 'ND', 'DC'])
                city = st.text_input("City", value="Los Angeles")
            
            with col_b:
                accident_date = st.date_input("Accident Date", value=datetime.now())
                accident_time = st.time_input("Accident Time", value=datetime.now().time())
            
            # Weather API option
            st.markdown("---")
            use_weather_api = st.checkbox("🌐 Fetch Real-time Weather (Requires API Key)")
            
            if use_weather_api:
                api_key = st.text_input("OpenWeatherMap API Key", type="password", help="Get free API key from openweathermap.org")
                if st.button("Fetch Weather"):
                    if api_key:
                        with st.spinner("Fetching weather data..."):
                            weather_data = get_weather_data(city, api_key)
                            if weather_data:
                                st.success("✅ Weather data fetched successfully!")
                                st.session_state['weather_data'] = weather_data
                            else:
                                st.error("❌ Failed to fetch weather data. Check your API key and city name.")
                    else:
                        st.warning("⚠️ Please enter your API key")
        
        with tab2:
            st.subheader("Weather Conditions")
            
            # Check if weather data is available
            if 'weather_data' in st.session_state:
                weather = st.session_state['weather_data']
                st.info(f"Using fetched weather data for {city}")
                temperature = st.number_input("Temperature (°F)", value=float(weather['temperature']), min_value=-50.0, max_value=150.0)
                humidity = st.slider("Humidity (%)", 0, 100, int(weather['humidity']))
                pressure = st.number_input("Pressure (inches)", value=float(weather['pressure']), min_value=28.0, max_value=32.0)
                visibility = st.number_input("Visibility (miles)", value=float(weather['visibility']), min_value=0.0, max_value=50.0)
                wind_speed = st.number_input("Wind Speed (mph)", value=float(weather['wind_speed']), min_value=0.0, max_value=100.0)
                weather_condition = st.selectbox("Weather Condition", 
                    options=['Clear', 'Cloudy', 'Rain', 'Snow', 'Fog', 'Thunderstorm', 'Overcast', 'Partly Cloudy', 'Haze'],
                    index=0 if weather['weather_condition'] == 'Clear' else 2)
            else:
                col_c, col_d = st.columns(2)
                with col_c:
                    temperature = st.number_input("Temperature (°F)", value=70.0, min_value=-50.0, max_value=150.0)
                    humidity = st.slider("Humidity (%)", 0, 100, 60)
                    pressure = st.number_input("Pressure (inches)", value=29.92, min_value=28.0, max_value=32.0)
                
                with col_d:
                    visibility = st.number_input("Visibility (miles)", value=10.0, min_value=0.0, max_value=50.0)
                    wind_speed = st.number_input("Wind Speed (mph)", value=5.0, min_value=0.0, max_value=100.0)
                    weather_condition = st.selectbox("Weather Condition", 
                        options=['Clear', 'Cloudy', 'Rain', 'Snow', 'Fog', 'Thunderstorm', 'Overcast', 'Partly Cloudy', 'Haze'])
            
            wind_direction = st.selectbox("Wind Direction", options=['N', 'S', 'E', 'W', 'NE', 'NW', 'SE', 'SW', 'Calm', 'Variable'])
        
        with tab3:
            st.subheader("Road Infrastructure & Features")
            
            col_e, col_f = st.columns(2)
            with col_e:
                distance = st.number_input("Distance Affected (miles)", value=0.5, min_value=0.0, max_value=10.0, step=0.1)
                side = st.selectbox("Side of Street", options=['R', 'L'])
            
            with col_f:
                sunrise_sunset = st.selectbox("Time Period", options=['Day', 'Night'])
                civil_twilight = st.selectbox("Civil Twilight", options=['Day', 'Night'])
            
            st.markdown("**Point of Interest (POI) Features**")
            col_g, col_h, col_i = st.columns(3)
            
            with col_g:
                amenity = st.checkbox("Amenity Nearby")
                crossing = st.checkbox("Crossing Nearby")
                junction = st.checkbox("Junction Nearby")
                station = st.checkbox("Station Nearby")
            
            with col_h:
                bump = st.checkbox("Speed Bump")
                give_way = st.checkbox("Give Way")
                no_exit = st.checkbox("No Exit")
                stop = st.checkbox("Stop Sign")
            
            with col_i:
                railway = st.checkbox("Railway Nearby")
                roundabout = st.checkbox("Roundabout")
                traffic_signal = st.checkbox("Traffic Signal")
                traffic_calming = st.checkbox("Traffic Calming")
            
            turning_loop = st.checkbox("Turning Loop")
        
        with tab4:
            st.subheader("Additional Information")
            
            nautical_twilight = st.selectbox("Nautical Twilight", options=['Day', 'Night'])
            astronomical_twilight = st.selectbox("Astronomical Twilight", options=['Day', 'Night'])
    
    with col2:
        st.header("🎯 Prediction")
        
        # Predict button
        if st.button("🔮 Predict Severity", use_container_width=True):
            with st.spinner("Analyzing accident conditions..."):
                # Extract datetime features
                hour = accident_time.hour
                day = accident_date.day
                month = accident_date.month
                year = accident_date.year
                day_of_week = accident_date.weekday()
                quarter = (month - 1) // 3 + 1
                
                # Derived features
                is_weekend = 1 if day_of_week >= 5 else 0
                is_rush_hour = 1 if (7 <= hour <= 9) or (17 <= hour <= 19) else 0
                time_of_day = get_time_of_day(hour)
                season = get_season(month)
                distance_category = categorize_distance(distance)
                temp_category = categorize_temperature(temperature)
                
                # POI count
                poi_count = sum([amenity, bump, crossing, give_way, junction, no_exit, 
                               railway, roundabout, station, stop, traffic_calming, 
                               traffic_signal, turning_loop])
                
                # Weather features
                low_visibility = 1 if visibility < 2 else 0
                high_wind = 1 if wind_speed > 30 else 0
                
                # Weather severity mapping
                weather_severity_map = {
                    'Clear': 0, 'Cloudy': 1, 'Overcast': 1, 'Partly Cloudy': 1,
                    'Rain': 2, 'Haze': 2, 'Snow': 3, 'Fog': 3, 'Thunderstorm': 3
                }
                weather_severity = weather_severity_map.get(weather_condition, 1)
                
                # Dummy duration (median value)
                duration_minutes = 30.0
                
                # Create feature dictionary matching training features
                input_data = {
                    'Distance(mi)': distance,
                    'City': city,
                    'State': state,
                    'Temperature(F)': temperature,
                    'Humidity(%)': humidity,
                    'Pressure(in)': pressure,
                    'Visibility(mi)': visibility,
                    'Wind_Direction': wind_direction,
                    'Wind_Speed(mph)': wind_speed,
                    'Weather_Condition': weather_condition,
                    'Amenity': amenity,
                    'Bump': bump,
                    'Crossing': crossing,
                    'Give_Way': give_way,
                    'Junction': junction,
                    'No_Exit': no_exit,
                    'Railway': railway,
                    'Roundabout': roundabout,
                    'Station': station,
                    'Stop': stop,
                    'Traffic_Calming': traffic_calming,
                    'Traffic_Signal': traffic_signal,
                    'Turning_Loop': turning_loop,
                    'Sunrise_Sunset': sunrise_sunset,
                    'Civil_Twilight': civil_twilight,
                    'Nautical_Twilight': nautical_twilight,
                    'Astronomical_Twilight': astronomical_twilight,
                    'Year': year,
                    'Month': month,
                    'Day': day,
                    'Hour': hour,
                    'DayOfWeek': day_of_week,
                    'Quarter': quarter,
                    'Is_Weekend': is_weekend,
                    'Is_Rush_Hour': is_rush_hour,
                    'Time_of_Day': time_of_day,
                    'Season': season,
                    'Duration_minutes': duration_minutes,
                    'Distance_Category': distance_category,
                    'POI_Count': poi_count,
                    'Low_Visibility': low_visibility,
                    'High_Wind': high_wind,
                    'Weather_Severity': weather_severity,
                    'Temp_Category': temp_category,
                    'Side': side
                }
                
                # Create DataFrame
                input_df = pd.DataFrame([input_data])
                
                # Encode categorical variables
                for col in label_encoders.keys():
                    if col in input_df.columns:
                        le = label_encoders[col]
                        try:
                            input_df[col] = le.transform(input_df[col].astype(str))
                        except:
                            # If new category, use most frequent class
                            input_df[col] = 0
                
                # Ensure all features match training features
                for col in feature_names:
                    if col not in input_df.columns:
                        input_df[col] = 0
                
                # Reorder columns to match training
                input_df = input_df[feature_names]
                
                # Scale features
                input_scaled = scaler.transform(input_df)
                
                # Make prediction
                prediction = model.predict(input_scaled)[0]
                prediction_proba = model.predict_proba(input_scaled)[0]
                
                # Display results
                st.markdown(f"""
                <div class="prediction-box severity-{prediction}">
                    <h2 style="margin: 0; color: {get_severity_color(prediction)};">
                        Severity Level: {prediction}
                    </h2>
                    <p style="font-size: 18px; margin: 10px 0;">
                        {get_severity_description(prediction)}
                    </p>
                </div>
                """, unsafe_allow_html=True)
                
                # Probability distribution
                st.markdown("### 📊 Confidence Distribution")
                fig = go.Figure(data=[
                    go.Bar(
                        x=['Level 1', 'Level 2', 'Level 3', 'Level 4'],
                        y=prediction_proba * 100,
                        marker_color=[get_severity_color(i+1) for i in range(4)],
                        text=[f'{p*100:.1f}%' for p in prediction_proba],
                        textposition='auto'
                    )
                ])
                fig.update_layout(
                    title="Probability for Each Severity Level",
                    xaxis_title="Severity Level",
                    yaxis_title="Probability (%)",
                    height=300,
                    showlegend=False
                )
                st.plotly_chart(fig, use_container_width=True)
                
                # Risk factors
                st.markdown("### ⚠️ Key Risk Factors")
                risk_factors = []
                
                if low_visibility:
                    risk_factors.append("🌫️ Low visibility detected")
                if high_wind:
                    risk_factors.append("💨 High wind speed")
                if weather_severity >= 3:
                    risk_factors.append("🌧️ Severe weather conditions")
                if is_rush_hour:
                    risk_factors.append("🚗 Rush hour traffic")
                if poi_count >= 3:
                    risk_factors.append("🛣️ Complex road infrastructure")
                if temperature < 32:
                    risk_factors.append("❄️ Freezing temperature")
                
                if risk_factors:
                    for factor in risk_factors:
                        st.warning(factor)
                else:
                    st.success("✅ No major risk factors detected")
    
    # Footer
    st.markdown("---")
    st.markdown("""
    <div style="text-align: center; color: #666;">
        <p><strong>Traffic Accident Severity Prediction System</strong></p>
        <p>Developed by Jathin Lalith Dachepalli | Task-3: Flipkart Internship - ML Domain</p>
        <p>⚠️ This is a predictive model. Always follow traffic rules and drive safely!</p>
    </div>
    """, unsafe_allow_html=True)

if __name__ == "__main__":
    main()