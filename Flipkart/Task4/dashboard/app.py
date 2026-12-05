import streamlit as st
import pandas as pd
import numpy as np
import time
import sys
import os
import folium
from streamlit_folium import st_folium
import pydeck as pdk

# Add project root to path to import src modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from src.data_generator import generate_vehicle_data
from src.predictor import IncidentPredictor

# Page Config
st.set_page_config(
    page_title="Flipkart Smart Fleet AI",
    page_icon="🚛",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Initialize Predictor
@st.cache_resource
def get_predictor():
    return IncidentPredictor()

predictor = get_predictor()

# Title and Description
st.title("🚛 AI-Powered Fleet Optimization & Incident Prediction")
st.markdown("""
**Real-time monitoring system for logistics fleets.** 
Predicts accidents, optimizes routes, and tracks engine health.
""")

# Sidebar Controls
st.sidebar.header("Control Panel")
refresh_rate = st.sidebar.slider("Refresh Rate (seconds)", 1, 10, 2)
show_raw_data = st.sidebar.checkbox("Show Raw Telemetry Data", False)

# Simulation Loop
placeholder = st.empty()

# Initialize session state for data storage if not exists
if "history" not in st.session_state:
    st.session_state.history = pd.DataFrame()

# Main Dashboard Loop
# We will use a simple implementation where the user clicks 'Refresh' or we use a loop
# Since Streamlit re-runs on interaction, we can make a 'Live Mode' toggle
live_mode = st.sidebar.toggle("Live Simulation Mode", value=True)

if live_mode:
    # Generate Data
    df = generate_vehicle_data()
    
    # Predict Risks
    risk_probs = predictor.predict(df)
    df["incident_probability"] = risk_probs
    df["risk_level"] = df["incident_probability"].apply(lambda x: "Critical" if x > 0.7 else ("High" if x > 0.4 else "Normal"))
    
    # Metrics Overlay
    kpi1, kpi2, kpi3, kpi4 = st.columns(4)
    avg_speed = df["speed"].mean()
    active_vehicles = len(df[df["speed"] > 0])
    high_risk_count = len(df[df["incident_probability"] > 0.5])
    
    kpi1.metric("Active Vehicles", f"{active_vehicles}/{len(df)}")
    kpi2.metric("Avg Fleet Speed", f"{avg_speed:.1f} km/h")
    kpi3.metric("High Risk Alerts", high_risk_count, delta_color="inverse")
    kpi4.metric("System Status", "Online", delta_color="normal")
    
    # Map Visualization
    st.subheader("📍 Live Fleet Tracking & Risk Heatmap")
    
    # Prepare data for Pydeck
    def get_color(risk):
        if risk == "Critical":
            return [255, 0, 0, 160]
        elif risk == "High":
            return [255, 165, 0, 160]
        else:
            return [0, 255, 0, 160]
            
    df["color"] = df["risk_level"].apply(get_color)
    
    # Pydeck Layer
    layer = pdk.Layer(
        "ScatterplotLayer",
        df,
        get_position='[longitude, latitude]',
        get_color='color',
        get_radius=200,
        pickable=True,
        auto_highlight=True
    )
    
    # Tooltip
    tooltip = {
        "html": "<b>Vehicle ID:</b> {vehicle_id} <br/> <b>Speed:</b> {speed} km/h <br/> <b>Risk:</b> {risk_level}",
        "style": {"backgroundColor": "steelblue", "color": "white"}
    }
    
    # Render Map (Bangalore)
    view_state = pdk.ViewState(
        latitude=12.9716,
        longitude=77.5946,
        zoom=11,
        pitch=50,
    )
    
    st.pydeck_chart(pdk.Deck(
        map_style='mapbox://styles/mapbox/dark-v9',
        initial_view_state=view_state,
        layers=[layer],
        tooltip=tooltip
    ))
    
    # Incident Alerts Section
    col1, col2 = st.columns([2, 1])
    
    with col1:
        st.subheader("⚠️ Real-Time Incident Predictions")
        high_risk_df = df[df["incident_probability"] > 0.4][["vehicle_id", "timestamp", "risk_level", "incident_probability", "speed", "weather"]]
        if not high_risk_df.empty:
            st.dataframe(high_risk_df.style.applymap(lambda v: 'color: red;' if v == 'Critical' else 'color: orange;', subset=['risk_level']))
        else:
            st.success("No high-risk incidents detected.")

    with col2:
        st.subheader("📊 Fleet Utilization")
        # Utilization Chart
        # Synthetic utilization data for demo
        util_data = pd.DataFrame({
            "Status": ["Moving", "Idle", "Maintenance"],
            "Count": [active_vehicles, len(df)-active_vehicles, 0] # Simple split
        })
        st.bar_chart(util_data.set_index("Status"))

    if show_raw_data:
        st.subheader("Raw Telemetry Feed")
        st.dataframe(df)

    # Rerun logic
    time.sleep(refresh_rate)
    st.rerun()

else:
    st.info("Toggle 'Live Simulation Mode' in the sidebar to start the system.")
