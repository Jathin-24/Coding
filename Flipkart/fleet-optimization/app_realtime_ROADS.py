import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import folium
from streamlit_folium import folium_static
from datetime import datetime
import time
import random
import pickle
import json

# Page configuration
st.set_page_config(
    page_title="🔴 LIVE Fleet Monitoring",
    page_icon="🚚",
    layout="wide",
)

# Custom CSS
st.markdown("""
    <style>
    .main { background-color: #0e1117; }
    .stMetric {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 15px;
        border-radius: 10px;
    }
    </style>
""", unsafe_allow_html=True)

# =============================================================================
# REAL ROAD ROUTES IN VISAKHAPATNAM
# =============================================================================

VIZAG_ROUTES = {
    'Beach_to_Temple': [
        (17.6869, 83.2185), (17.6885, 83.2205), (17.6900, 83.2225),
        (17.6920, 83.2250), (17.6945, 83.2285), (17.6970, 83.2340),
        (17.6990, 83.2420), (17.7010, 83.2520), (17.7025, 83.2650),
        (17.7035, 83.2800), (17.7042, 83.2978)
    ],
    'Temple_to_Mall': [
        (17.7042, 83.2978), (17.7060, 83.2990), (17.7085, 83.2998),
        (17.7120, 83.3005), (17.7165, 83.3010), (17.7200, 83.3012),
        (17.7231, 83.3012)
    ],
    'Mall_to_Port': [
        (17.7231, 83.3012), (17.7200, 83.2990), (17.7160, 83.2960),
        (17.7110, 83.2910), (17.7050, 83.2850), (17.6990, 83.2780),
        (17.6930, 83.2680), (17.6880, 83.2550), (17.6850, 83.2420),
        (17.6835, 83.2320)
    ],
    'City_Circle': [
        (17.6908, 83.2121), (17.6930, 83.2165), (17.6955, 83.2220),
        (17.6985, 83.2290), (17.7015, 83.2380), (17.7040, 83.2480),
        (17.7060, 83.2590), (17.7075, 83.2700), (17.7090, 83.2820),
        (17.7105, 83.2920), (17.7120, 83.2978), (17.7100, 83.2900),
        (17.7070, 83.2800), (17.7030, 83.2680), (17.6985, 83.2550),
        (17.6940, 83.2420), (17.6908, 83.2290), (17.6890, 83.2180),
        (17.6908, 83.2121)
    ]
}

# =============================================================================
# INITIALIZE VEHICLES WITH ROUTES
# =============================================================================

def initialize_fleet():
    """Initialize vehicle fleet with routes"""
    if 'vehicles' not in st.session_state:
        st.session_state.vehicles = []
        route_list = list(VIZAG_ROUTES.items())
        
        # Create 10 vehicles
        for i in range(10):
            route_name, waypoints = random.choice(route_list)
            start_idx = random.randint(0, len(waypoints) - 2)
            
            st.session_state.vehicles.append({
                'id': f'FL-{i+1:03d}',
                'route_name': route_name,
                'waypoints': waypoints,
                'current_idx': start_idx,
                'progress': 0.0,
                'lat': waypoints[start_idx][0],
                'lon': waypoints[start_idx][1],
                'speed': random.randint(35, 65),
                'engine_temp': random.randint(85, 100),
                'fuel': random.randint(40, 100),
                'braking': 0,
                'status': random.choice(['Delivering', 'Returning']),
                'driver': f'Driver {i+1}',
                'packages': random.randint(5, 20)
            })
    
    # Initialize counters
    if 'update_count' not in st.session_state:
        st.session_state.update_count = 0
    if 'total_distance' not in st.session_state:
        st.session_state.total_distance = 0

# Initialize immediately
initialize_fleet()

# =============================================================================
# MOVEMENT ENGINE - THIS ACTUALLY MOVES VEHICLES!
# =============================================================================

def move_vehicles():
    """Move all vehicles along their routes"""
    
    for vehicle in st.session_state.vehicles:
        waypoints = vehicle['waypoints']
        idx = vehicle['current_idx']
        progress = vehicle['progress']
        
        # Speed factor: higher speed = faster movement
        # 60 km/h = 16.7 m/s, update every 2 sec = 33 meters
        # Average waypoint distance ~500m, so progress += 0.066 per update
        move_speed = (vehicle['speed'] / 60.0) * 0.07
        progress += move_speed
        
        # Move to next waypoint when progress >= 1
        if progress >= 1.0:
            progress = 0.0
            idx += 1
            
            # Loop back to start
            if idx >= len(waypoints) - 1:
                idx = 0
                vehicle['status'] = 'Returning' if vehicle['status'] == 'Delivering' else 'Delivering'
        
        # Calculate current position (interpolation between waypoints)
        current_wp = waypoints[idx]
        next_wp = waypoints[min(idx + 1, len(waypoints) - 1)]
        
        # Smooth interpolation
        vehicle['lat'] = current_wp[0] + (next_wp[0] - current_wp[0]) * progress
        vehicle['lon'] = current_wp[1] + (next_wp[1] - current_wp[1]) * progress
        
        # Update vehicle state
        vehicle['current_idx'] = idx
        vehicle['progress'] = progress
        
        # Realistic metric updates
        vehicle['speed'] = max(20, min(80, vehicle['speed'] + random.randint(-4, 4)))
        vehicle['engine_temp'] = max(75, min(115, vehicle['engine_temp'] + random.uniform(-1, 2)))
        vehicle['fuel'] = max(10, vehicle['fuel'] - random.uniform(0.05, 0.15))
        
        if random.random() < 0.03:
            vehicle['braking'] += 1
        
        # Track distance
        if progress > 0:
            step_distance = ((next_wp[0] - current_wp[0])**2 + (next_wp[1] - current_wp[1])**2)**0.5
            st.session_state.total_distance += step_distance * move_speed
    
    st.session_state.update_count += 1

# =============================================================================
# ML RISK PREDICTION
# =============================================================================

def calculate_risk(vehicle):
    """Calculate ML-based risk score"""
    risk = 0.0
    
    # Engine temperature risk
    if vehicle['engine_temp'] > 105:
        risk += 0.35
    elif vehicle['engine_temp'] > 100:
        risk += 0.20
    
    # Speed risk
    if vehicle['speed'] > 70:
        risk += 0.25
    elif vehicle['speed'] < 25:
        risk += 0.15
    
    # Fuel risk
    if vehicle['fuel'] < 20:
        risk += 0.20
    
    # Braking pattern risk
    if vehicle['braking'] > 5:
        risk += 0.15
    
    # Add slight randomness
    risk = min(0.95, max(0.05, risk + random.uniform(-0.05, 0.05)))
    
    return risk

# =============================================================================
# SIDEBAR
# =============================================================================

st.sidebar.title("🔴 LIVE Fleet Monitor")
st.sidebar.markdown("---")

st.sidebar.markdown(f"""
    <div style="text-align: center; padding: 15px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 10px;">
        <h2 style="margin: 0; color: white;">🔴 LIVE</h2>
        <p style="margin: 5px 0 0 0; font-size: 14px; color: white;">Update #{st.session_state.update_count}</p>
    </div>
""", unsafe_allow_html=True)

st.sidebar.markdown("---")

# Controls
auto_update = st.sidebar.checkbox("🔄 Auto Update", value=True)
update_speed = st.sidebar.slider("Update Speed (sec)", 1, 5, 2)

st.sidebar.markdown("---")
st.sidebar.subheader("📊 Fleet Stats")
st.sidebar.metric("Total Vehicles", len(st.session_state.vehicles))
st.sidebar.metric("Distance Tracked", f"{st.session_state.total_distance:.1f} km")

st.sidebar.markdown("---")
risk_threshold = st.sidebar.slider("Risk Threshold", 0.0, 1.0, 0.7)

# =============================================================================
# MOVE VEHICLES (THIS IS KEY!)
# =============================================================================

move_vehicles()

# Create DataFrame
vehicles_df = pd.DataFrame(st.session_state.vehicles)
vehicles_df['risk'] = vehicles_df.apply(calculate_risk, axis=1)

# =============================================================================
# MAIN DASHBOARD
# =============================================================================

col1, col2, col3, col4 = st.columns([3, 1, 1, 1])

with col1:
    st.title("🚛 Real-Time Fleet Tracking")
    st.caption(f"🔴 LIVE Update #{st.session_state.update_count} | {datetime.now().strftime('%H:%M:%S')}")

with col2:
    active = len(vehicles_df[vehicles_df['status'] == 'Delivering'])
    st.metric("Active", f"{active}/{len(vehicles_df)}")

with col3:
    high_risk = len(vehicles_df[vehicles_df['risk'] > risk_threshold])
    st.metric("⚠️ Alerts", high_risk)

with col4:
    avg_speed = vehicles_df['speed'].mean()
    st.metric("Avg Speed", f"{avg_speed:.0f} km/h")

st.markdown("---")

# =============================================================================
# MAP WITH MOVING VEHICLES
# =============================================================================

tab1, tab2, tab3 = st.tabs(["🗺️ Live Map", "📊 Analytics", "🚨 Alerts"])

with tab1:
    col1, col2 = st.columns([3, 1])
    
    with col1:
        st.subheader("🗺️ Vehicle Tracking (Roads)")
        
        # Create map
        m = folium.Map(
            location=[17.70, 83.25],
            zoom_start=12,
            tiles='OpenStreetMap'
        )
        
        # Draw routes as colored lines FIRST
        route_colors = {
            'Beach_to_Temple': '#3498db',
            'Temple_to_Mall': '#2ecc71',
            'Mall_to_Port': '#9b59b6',
            'City_Circle': '#e74c3c'
        }
        
        for route_name, waypoints in VIZAG_ROUTES.items():
            folium.PolyLine(
                waypoints,
                color=route_colors.get(route_name, 'gray'),
                weight=3,
                opacity=0.6,
                popup=route_name.replace('_', ' ')
            ).add_to(m)
        
        # Add vehicles as ICONS (not markers!)
        for idx, vehicle in vehicles_df.iterrows():
            risk = vehicle['risk']
            
            # Determine icon color
            if risk > 0.7:
                icon_color = 'red'
                icon_name = 'truck'
            elif risk > 0.5:
                icon_color = 'orange'
                icon_name = 'truck'
            else:
                icon_color = 'green'
                icon_name = 'truck'
            
            # Create detailed popup
            popup_html = f"""
                <div style="font-family: Arial; min-width: 200px;">
                    <h3 style="margin: 0; color: #2c3e50;">{vehicle['id']}</h3>
                    <hr style="margin: 5px 0;">
                    <table style="width: 100%; font-size: 13px;">
                        <tr><td><b>Route:</b></td><td>{vehicle['route_name'].replace('_', ' ')}</td></tr>
                        <tr><td><b>Status:</b></td><td>{vehicle['status']}</td></tr>
                        <tr><td><b>Speed:</b></td><td>{vehicle['speed']} km/h</td></tr>
                        <tr><td><b>Risk:</b></td><td style="color: {icon_color}; font-weight: bold;">{risk:.1%}</td></tr>
                        <tr><td><b>Engine:</b></td><td>{vehicle['engine_temp']:.0f}°C</td></tr>
                        <tr><td><b>Fuel:</b></td><td>{vehicle['fuel']:.0f}%</td></tr>
                        <tr><td><b>Packages:</b></td><td>{vehicle['packages']}</td></tr>
                        <tr><td><b>Driver:</b></td><td>{vehicle['driver']}</td></tr>
                    </table>
                    <hr style="margin: 5px 0;">
                    <small>Last update: {datetime.now().strftime('%H:%M:%S')}</small>
                </div>
            """
            
            # Add truck icon marker
            folium.Marker(
                location=[vehicle['lat'], vehicle['lon']],
                popup=folium.Popup(popup_html, max_width=300),
                tooltip=f"{vehicle['id']} - {vehicle['speed']} km/h",
                icon=folium.Icon(
                    color=icon_color,
                    icon='truck',
                    prefix='fa'
                )
            ).add_to(m)
            
            # Add speed label
            folium.Marker(
                location=[vehicle['lat'], vehicle['lon']],
                icon=folium.DivIcon(html=f"""
                    <div style="
                        font-size: 10px;
                        font-weight: bold;
                        color: white;
                        background: {icon_color};
                        padding: 2px 5px;
                        border-radius: 3px;
                        white-space: nowrap;
                        margin-top: 25px;
                        margin-left: -15px;
                    ">{vehicle['speed']} km/h</div>
                """)
            ).add_to(m)
        
        # Display map
        folium_static(m, width=900, height=600)
    
    with col2:
        st.subheader("🚨 Live Status")
        
        # High risk alerts
        alerts = vehicles_df[vehicles_df['risk'] > risk_threshold].sort_values('risk', ascending=False)
        
        if len(alerts) > 0:
            st.error(f"⚠️ {len(alerts)} High Risk!")
            for idx, v in alerts.iterrows():
                st.warning(f"""
                    **{v['id']}**  
                    Risk: {v['risk']:.0%}  
                    Temp: {v['engine_temp']:.0f}°C
                """)
        else:
            st.success("✅ All Safe")
        
        st.markdown("---")
        st.subheader("📡 Recent Updates")
        
        for i in range(min(5, len(vehicles_df))):
            v = vehicles_df.iloc[i]
            st.text(f"{v['id']}: {v['speed']} km/h")

with tab2:
    st.subheader("📊 Fleet Analytics")
    
    col1, col2 = st.columns(2)
    
    with col1:
        # Risk distribution
        fig = px.histogram(
            vehicles_df, x='risk', nbins=15,
            title='Risk Distribution',
            color_discrete_sequence=['#667eea']
        )
        fig.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig, use_container_width=True)
    
    with col2:
        # Speed by status
        fig2 = px.box(
            vehicles_df, x='status', y='speed',
            title='Speed Distribution',
            color='status'
        )
        fig2.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig2, use_container_width=True)

with tab3:
    st.subheader("🚨 Alert Management")
    
    high_risk = vehicles_df[vehicles_df['risk'] > 0.7].sort_values('risk', ascending=False)
    
    if len(high_risk) > 0:
        for idx, v in high_risk.iterrows():
            with st.expander(f"⚠️ {v['id']} - Risk: {v['risk']:.0%}"):
                col1, col2, col3 = st.columns(3)
                with col1:
                    st.metric("Speed", f"{v['speed']} km/h")
                with col2:
                    st.metric("Engine", f"{v['engine_temp']:.0f}°C")
                with col3:
                    st.metric("Fuel", f"{v['fuel']:.0f}%")
                
                if st.button(f"🔄 Reroute {v['id']}", key=f"btn_{idx}"):
                    st.success("Rerouting initiated!")
    else:
        st.success("✅ No alerts - All vehicles operating normally")

# Footer
st.markdown("---")
col1, col2, col3 = st.columns(3)
with col1:
    st.caption("🏢 Flipkart Pvt Ltd")
with col2:
    st.caption("👨‍💻 Jathin Lalith Dachepalli")
with col3:
    st.caption(f"🔴 {datetime.now().strftime('%H:%M:%S')}")

# AUTO-UPDATE (CRITICAL!)
if auto_update:
    time.sleep(update_speed)
    st.rerun()  # This triggers the refresh!