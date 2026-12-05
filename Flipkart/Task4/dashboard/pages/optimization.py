import streamlit as st
import pandas as pd
import folium
from streamlit_folium import st_folium
import sys
import os
import random

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))
from src.optimizer import FleetOptimizer
from src.data_generator import LOCATIONS, VEHICLE_IDS

st.set_page_config(page_title="Route Optimization", page_icon="🧩", layout="wide")

st.title("🧩 Fleet Route Optimization")
st.markdown("Optimize delivery routes for active vehicles to minimize travel distance.")

optimizer = FleetOptimizer()

# Sidebar inputs
num_tasks = st.sidebar.slider("Number of Delivery Tasks", 5, 20, 10)
if st.button("Generate New Tasks"):
    st.session_state.tasks = []
    for _ in range(num_tasks):
        # Generate random task locations around Bangalore
        lat = 12.9716 + random.uniform(-0.1, 0.1)
        lon = 77.5946 + random.uniform(-0.1, 0.1)
        st.session_state.tasks.append((lat, lon))

if "tasks" not in st.session_state:
    st.session_state.tasks = []
    # Initial tasks
    for _ in range(5):
        lat = 12.9716 + random.uniform(-0.05, 0.05)
        lon = 77.5946 + random.uniform(-0.05, 0.05)
        st.session_state.tasks.append((lat, lon))

# Display Map with Tasks and Vehicles
col1, col2 = st.columns([3, 1])

with col1:
    m = folium.Map(location=[12.9716, 77.5946], zoom_start=11)
    
    # Plot Vehicles (Simulated start positions from data generator locations)
    # We'll use the first 4 vehicles from ID list
    vehicle_locs = []
    for i in range(4):
        # Just pick random start locations from defined hotspots
        loc = LOCATIONS[i % len(LOCATIONS)]
        vehicle_locs.append(loc)
        folium.Marker(
            loc, 
            tooltip=f"Vehicle {VEHICLE_IDS[i]}",
            icon=folium.Icon(color="blue", icon="truck", prefix="fa")
        ).add_to(m)

    # Plot Tasks
    for i, task in enumerate(st.session_state.tasks):
        folium.Marker(
            task, 
            tooltip=f"Task {i+1}",
            icon=folium.Icon(color="red", icon="box", prefix="fa")
        ).add_to(m)
        
    # Optimization
    if st.button("Optimize Routes Now"):
        with st.spinner("Calculating optimal routes..."):
            routes = optimizer.optimize_routes(vehicle_locs, st.session_state.tasks)
            
            # Display Routes
            colors = ["blue", "green", "purple", "orange"]
            for idx, (vehicle, path) in enumerate(routes.items()):
                if path:
                    folium.PolyLine(
                        locations=path, 
                        color=colors[idx % len(colors)],
                        weight=5,
                        opacity=0.8,
                        tooltip=vehicle
                    ).add_to(m)
            
            st.success(f"Optimization Complete! Allocated {len(routes)} vehicles.")
            
    st_folium(m, width=None, height=600)

with col2:
    st.subheader("Task Details")
    task_df = pd.DataFrame(st.session_state.tasks, columns=["Latitude", "Longitude"])
    st.dataframe(task_df)
    
    st.info("Blue markers are vehicles. Red markers are delivery tasks.")
