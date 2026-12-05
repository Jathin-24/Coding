"""
Real-Time Fleet Monitoring Dashboard with Live Streaming
Developed by: Jathin Lalith Dachepalli
Flipkart Internship - Task 4

This dashboard updates AUTOMATICALLY every 2 seconds with real streaming data
"""

import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots
import folium
from streamlit_folium import folium_static
from datetime import datetime, timedelta
import time
import random
import json

# Page configuration
st.set_page_config(
    page_title="🔴 LIVE Fleet Monitoring",
    page_icon="🚚",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for real-time feel
st.markdown("""
    <style>
    .main {
        background-color: #0e1117;
    }
    .stMetric {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 15px;
        border-radius: 10px;
    }
    .live-indicator {
        animation: pulse 2s infinite;
    }
    @keyframes pulse {
        0% { opacity: 1; }
        50% { opacity: 0.5; }
        100% { opacity: 1; }
    }
    </style>
""", unsafe_allow_html=True)

# =============================================================================
# INITIALIZE SESSION STATE - MUST BE FIRST!
# =============================================================================

def initialize_vehicles():
    """Initialize vehicle data in session state"""
    if 'vehicles' not in st.session_state:
        st.session_state.vehicles = []
        
        base_locations = [
            (17.6869, 83.2185),
            (17.7042, 83.2978),
            (17.7231, 83.3012),
            (17.6908, 83.2121),
            (17.7141, 83.2978),
        ]
        
        for i in range(15):
            base_loc = random.choice(base_locations)
            st.session_state.vehicles.append({
                'vehicle_id': f'VZG-FL-{str(i+1).zfill(3)}',
                'latitude': base_loc[0],
                'longitude': base_loc[1],
                'speed': random.randint(30, 60),
                'engine_temp': random.randint(80, 95),
                'fuel_level': random.randint(40, 100),
                'harsh_braking_count': 0,
                'status': random.choice(['Delivering', 'Idle', 'Returning']),
                'driver': f'Driver_{i+1}',
                'packages': random.randint(0, 15),
                'hours_driven': random.uniform(0, 4)
            })
    
    # Initialize update counter
    if 'update_count' not in st.session_state:
        st.session_state.update_count = 0

# INITIALIZE IMMEDIATELY
initialize_vehicles()

# =============================================================================
# REAL-TIME DATA FUNCTIONS
# =============================================================================

def update_vehicle_positions():
    """Update all vehicle positions (simulates GPS updates)"""
    for vehicle in st.session_state.vehicles:
        # Update position (small random movement)
        vehicle['latitude'] += random.uniform(-0.002, 0.002)
        vehicle['longitude'] += random.uniform(-0.002, 0.002)
        
        # Keep within Vizag bounds
        vehicle['latitude'] = max(17.65, min(17.75, vehicle['latitude']))
        vehicle['longitude'] = max(83.15, min(83.35, vehicle['longitude']))
        
        # Update speed
        vehicle['speed'] += random.randint(-5, 5)
        vehicle['speed'] = max(10, min(80, vehicle['speed']))
        
        # Update engine temp
        vehicle['engine_temp'] += random.uniform(-2, 3)
        vehicle['engine_temp'] = max(70, min(120, vehicle['engine_temp']))
        
        # Fuel consumption
        vehicle['fuel_level'] -= random.uniform(0.1, 0.3)
        vehicle['fuel_level'] = max(0, vehicle['fuel_level'])
        
        # Random harsh braking
        if random.random() < 0.03:
            vehicle['harsh_braking_count'] += 1
        
        # Driving hours
        vehicle['hours_driven'] += 0.0005
    
    # Increment update counter
    st.session_state.update_count += 1

def calculate_risk_score(vehicle):
    """Calculate incident risk in real-time"""
    risk = 0
    if vehicle['engine_temp'] > 105: risk += 0.3
    if vehicle['speed'] > 70: risk += 0.2
    if vehicle['hours_driven'] > 6: risk += 0.3
    if vehicle['fuel_level'] < 20: risk += 0.1
    if vehicle['harsh_braking_count'] > 5: risk += 0.1
    return min(0.95, risk + random.uniform(0, 0.2))

# =============================================================================
# SIDEBAR - LIVE CONTROLS
# =============================================================================

st.sidebar.title("🔴 LIVE Fleet Control")
st.sidebar.markdown("---")

# Live indicator
st.sidebar.markdown(f"""
    <div style="text-align: center; padding: 10px; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 10px;">
        <h3 style="margin: 0; color: white;">
            <span class="live-indicator">🔴</span> LIVE
        </h3>
        <p style="margin: 0; font-size: 12px; color: white;">Update #{st.session_state.update_count}</p>
    </div>
""", unsafe_allow_html=True)

st.sidebar.markdown("---")

# Auto-refresh control
auto_refresh = st.sidebar.checkbox("🔄 Auto Refresh", value=True)
refresh_interval = st.sidebar.slider("Refresh Interval (sec)", 1, 10, 2)

# Filters
st.sidebar.subheader("🔍 Filters")
status_filter = st.sidebar.multiselect(
    "Vehicle Status",
    ['Delivering', 'Idle', 'Returning'],
    default=['Delivering', 'Returning']
)

risk_threshold = st.sidebar.slider("Risk Alert Threshold", 0.0, 1.0, 0.7)

# System stats
st.sidebar.markdown("---")
st.sidebar.subheader("⚙️ System Status")
st.sidebar.success("✓ Data Stream: ACTIVE")
st.sidebar.success("✓ ML Inference: RUNNING")
st.sidebar.success("✓ GPS Tracking: ONLINE")
st.sidebar.info(f"⏰ {datetime.now().strftime('%H:%M:%S')}")

# =============================================================================
# UPDATE POSITIONS AND CREATE DATAFRAME
# =============================================================================

# Update positions
update_vehicle_positions()

# Convert to DataFrame
vehicles_df = pd.DataFrame(st.session_state.vehicles)
vehicles_df['incident_risk'] = vehicles_df.apply(calculate_risk_score, axis=1)
vehicles_df['last_updated'] = datetime.now()

# Filter
filtered_vehicles = vehicles_df[vehicles_df['status'].isin(status_filter)] if status_filter else vehicles_df

# =============================================================================
# MAIN DASHBOARD
# =============================================================================

# Header with live timestamp
col1, col2, col3, col4 = st.columns([3, 1, 1, 1])
with col1:
    st.title("🚛 Real-Time Fleet Monitoring")
    st.caption(f"🔴 LIVE - Update #{st.session_state.update_count} - {datetime.now().strftime('%H:%M:%S.%f')[:-3]}")
with col2:
    active_vehicles = len(vehicles_df[vehicles_df['status'] != 'Idle'])
    st.metric("Active", f"{active_vehicles}/{len(vehicles_df)}")
with col3:
    high_risk = len(vehicles_df[vehicles_df['incident_risk'] > risk_threshold])
    st.metric("⚠️ High Risk", high_risk, 
             delta=f"{(high_risk/len(vehicles_df)*100):.0f}%",
             delta_color="inverse")
with col4:
    avg_speed = vehicles_df['speed'].mean()
    st.metric("Avg Speed", f"{avg_speed:.0f} km/h")

st.markdown("---")

# =============================================================================
# TAB LAYOUT
# =============================================================================

tab1, tab2, tab3, tab4 = st.tabs(["🗺️ Live Map", "📊 Real-Time Analytics", "⚠️ Active Alerts", "📈 Statistics"])

# TAB 1: LIVE MAP
with tab1:
    col1, col2 = st.columns([3, 1])
    
    with col1:
        st.subheader("🗺️ Live Vehicle Tracking")
        
        # Create map
        center_lat = vehicles_df['latitude'].mean()
        center_lon = vehicles_df['longitude'].mean()
        
        m = folium.Map(
            location=[center_lat, center_lon],
            zoom_start=12,
            tiles='OpenStreetMap'
        )
        
        # Add vehicle markers
        for idx, vehicle in filtered_vehicles.iterrows():
            # Color based on risk
            risk = vehicle['incident_risk']
            if risk > 0.7:
                color = 'red'
                icon = 'exclamation-triangle'
            elif risk > 0.5:
                color = 'orange'
                icon = 'warning'
            else:
                color = 'green'
                icon = 'check'
            
            # Popup with real-time data
            popup_html = f"""
                <div style="font-family: Arial; width: 200px;">
                    <h4 style="margin: 0; color: #333;">{vehicle['vehicle_id']}</h4>
                    <hr style="margin: 5px 0;">
                    <b>Status:</b> {vehicle['status']}<br>
                    <b>Speed:</b> {vehicle['speed']} km/h<br>
                    <b>Risk:</b> <span style="color: {color}; font-weight: bold;">{risk:.1%}</span><br>
                    <b>Engine:</b> {vehicle['engine_temp']:.1f}°C<br>
                    <b>Fuel:</b> {vehicle['fuel_level']:.0f}%<br>
                    <b>Driver:</b> {vehicle['driver']}<br>
                    <b>Updated:</b> {datetime.now().strftime('%H:%M:%S')}
                </div>
            """
            
            folium.Marker(
                [vehicle['latitude'], vehicle['longitude']],
                popup=folium.Popup(popup_html, max_width=250),
                icon=folium.Icon(color=color, icon=icon, prefix='fa')
            ).add_to(m)
        
        # Display map
        folium_static(m, width=900, height=600)
    
    with col2:
        st.subheader("🚨 Live Alerts")
        
        # High-risk vehicles
        high_risk_vehicles = filtered_vehicles[filtered_vehicles['incident_risk'] > risk_threshold].sort_values('incident_risk', ascending=False)
        
        if len(high_risk_vehicles) > 0:
            for idx, vehicle in high_risk_vehicles.iterrows():
                st.error(f"""
                    **{vehicle['vehicle_id']}**  
                    Risk: {vehicle['incident_risk']:.1%}  
                    Temp: {vehicle['engine_temp']:.0f}°C  
                    Speed: {vehicle['speed']} km/h
                """)
        else:
            st.success("✅ All vehicles operating normally")
        
        st.markdown("---")
        
        # Recent events log
        st.subheader("📜 Event Log")
        st.caption(f"Last 5 updates")
        
        for i in range(min(5, len(filtered_vehicles))):
            vehicle = filtered_vehicles.iloc[i]
            st.text(f"{datetime.now().strftime('%H:%M:%S')} - {vehicle['vehicle_id']} @ {vehicle['speed']} km/h")

# TAB 2: REAL-TIME ANALYTICS
with tab2:
    st.subheader("📊 Live Performance Metrics")
    
    col1, col2 = st.columns(2)
    
    with col1:
        # Real-time risk distribution
        fig_risk = px.histogram(
            vehicles_df,
            x='incident_risk',
            nbins=20,
            title='🔴 LIVE: Incident Risk Distribution',
            labels={'incident_risk': 'Risk Score'},
            color_discrete_sequence=['#667eea']
        )
        fig_risk.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white',
            height=300
        )
        st.plotly_chart(fig_risk, use_container_width=True)
        
        # Speed vs Risk scatter
        fig_scatter = px.scatter(
            vehicles_df,
            x='speed',
            y='incident_risk',
            color='engine_temp',
            size='hours_driven',
            hover_data=['vehicle_id'],
            title='🔴 LIVE: Speed vs Risk Analysis',
            color_continuous_scale='Reds'
        )
        fig_scatter.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white',
            height=300
        )
        st.plotly_chart(fig_scatter, use_container_width=True)
    
    with col2:
        # Engine temperature gauge
        avg_temp = vehicles_df['engine_temp'].mean()
        fig_gauge = go.Figure(go.Indicator(
            mode="gauge+number+delta",
            value=avg_temp,
            domain={'x': [0, 1], 'y': [0, 1]},
            title={'text': "🔴 LIVE Engine Temperature"},
            delta={'reference': 90},
            gauge={
                'axis': {'range': [None, 120]},
                'bar': {'color': "darkblue"},
                'steps': [
                    {'range': [0, 90], 'color': "lightgreen"},
                    {'range': [90, 105], 'color': "yellow"},
                    {'range': [105, 120], 'color': "red"}
                ],
                'threshold': {
                    'line': {'color': "red", 'width': 4},
                    'thickness': 0.75,
                    'value': 105
                }
            }
        ))
        fig_gauge.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white',
            height=300
        )
        st.plotly_chart(fig_gauge, use_container_width=True)
        
        # Real-time speed distribution
        fig_speed = px.box(
            vehicles_df,
            x='status',
            y='speed',
            title='🔴 LIVE: Speed by Status',
            color='status'
        )
        fig_speed.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white',
            height=300
        )
        st.plotly_chart(fig_speed, use_container_width=True)

# TAB 3: ACTIVE ALERTS
with tab3:
    st.subheader("⚠️ Active Alerts & Warnings")
    
    high_risk_vehicles = vehicles_df[vehicles_df['incident_risk'] > 0.7].sort_values('incident_risk', ascending=False)
    medium_risk_vehicles = vehicles_df[(vehicles_df['incident_risk'] > 0.5) & (vehicles_df['incident_risk'] <= 0.7)]
    
    col1, col2, col3 = st.columns(3)
    
    with col1:
        st.metric("🔴 Critical", len(high_risk_vehicles))
    with col2:
        st.metric("🟡 Warning", len(medium_risk_vehicles))
    with col3:
        st.metric("🟢 Normal", len(vehicles_df[vehicles_df['incident_risk'] <= 0.5]))
    
    st.markdown("---")
    
    if len(high_risk_vehicles) > 0:
        st.error(f"🚨 {len(high_risk_vehicles)} vehicles require immediate attention!")
        
        for idx, vehicle in high_risk_vehicles.iterrows():
            with st.expander(f"❌ {vehicle['vehicle_id']} - Risk: {vehicle['incident_risk']:.1%} - 🔴 LIVE"):
                col1, col2, col3, col4 = st.columns(4)
                
                with col1:
                    st.metric("Speed", f"{vehicle['speed']} km/h")
                with col2:
                    st.metric("Engine", f"{vehicle['engine_temp']:.1f}°C", 
                             delta=f"{vehicle['engine_temp'] - 90:.1f}°C" if vehicle['engine_temp'] > 90 else None,
                             delta_color="inverse")
                with col3:
                    st.metric("Fuel", f"{vehicle['fuel_level']:.0f}%")
                with col4:
                    st.metric("Hours", f"{vehicle['hours_driven']:.1f}h")
                
                col1, col2, col3 = st.columns(3)
                with col1:
                    if st.button(f"🔄 Reroute", key=f"reroute_{idx}"):
                        st.success("✓ Rerouting initiated!")
                with col2:
                    if st.button(f"📞 Call Driver", key=f"call_{idx}"):
                        st.info("📞 Calling driver...")
                with col3:
                    if st.button(f"🛑 Emergency Stop", key=f"stop_{idx}"):
                        st.warning("🛑 Stop request sent")
    else:
        st.success("✅ All vehicles operating within normal parameters")

# TAB 4: STATISTICS
with tab4:
    st.subheader("📈 Fleet Statistics")
    
    col1, col2, col3, col4 = st.columns(4)
    
    with col1:
        st.metric("Total Vehicles", len(vehicles_df))
    with col2:
        delivering = len(vehicles_df[vehicles_df['status'] == 'Delivering'])
        st.metric("Delivering", delivering)
    with col3:
        avg_fuel = vehicles_df['fuel_level'].mean()
        st.metric("Avg Fuel", f"{avg_fuel:.0f}%")
    with col4:
        total_packages = vehicles_df['packages'].sum()
        st.metric("Total Packages", total_packages)
    
    st.markdown("---")
    
    # Data table
    st.subheader("🔴 LIVE Vehicle Data")
    
    display_df = vehicles_df[['vehicle_id', 'status', 'speed', 'engine_temp', 'fuel_level', 'incident_risk']].copy()
    display_df['incident_risk'] = display_df['incident_risk'].apply(lambda x: f"{x:.1%}")
    display_df['engine_temp'] = display_df['engine_temp'].apply(lambda x: f"{x:.1f}°C")
    display_df['fuel_level'] = display_df['fuel_level'].apply(lambda x: f"{x:.0f}%")
    
    st.dataframe(
        display_df,
        hide_index=True,
        use_container_width=True
    )

# =============================================================================
# FOOTER
# =============================================================================

st.markdown("---")
col1, col2, col3 = st.columns(3)

with col1:
    st.caption("🏢 Flipkart Pvt Ltd")
with col2:
    st.caption("👨‍💻 Developed by: Jathin Lalith Dachepalli")
with col3:
    st.caption(f"🔴 LIVE | {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

# =============================================================================
# AUTO-REFRESH
# =============================================================================

if auto_refresh:
    time.sleep(refresh_interval)
    st.rerun()