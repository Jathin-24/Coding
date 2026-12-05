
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

# Page configuration
st.set_page_config(
    page_title="Flipkart Fleet Optimization",
    page_icon="🚚",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown("""
    <style>
    .main {
        background-color: #0e1117;
    }
    .metric-card {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 20px;
        border-radius: 10px;
        color: white;
    }
    .alert-high {
        background-color: #ff4444;
        padding: 10px;
        border-radius: 5px;
        color: white;
        font-weight: bold;
    }
    .alert-medium {
        background-color: #ffaa00;
        padding: 10px;
        border-radius: 5px;
        color: white;
    }
    </style>
""", unsafe_allow_html=True)

# =============================================================================
# DATA GENERATION FUNCTIONS
# =============================================================================

@st.cache_data
def generate_vehicle_data():
    """Generate sample fleet data"""
    vehicles = []
    
    # Vizag coordinates
    base_locations = [
        (17.6869, 83.2185),  # RK Beach
        (17.7042, 83.2978),  # Simhachalam
        (17.7231, 83.3012),  # Madhurawada
        (17.6908, 83.2121),  # Dwaraka Nagar
        (17.7141, 83.2978),  # Gajuwaka
    ]
    
    for i in range(20):
        base_loc = random.choice(base_locations)
        vehicles.append({
            'vehicle_id': f'VZG-FL-{str(i+1).zfill(3)}',
            'latitude': base_loc[0] + random.uniform(-0.02, 0.02),
            'longitude': base_loc[1] + random.uniform(-0.02, 0.02),
            'speed': random.randint(20, 70),
            'engine_temp': random.randint(75, 110),
            'fuel_level': random.randint(20, 100),
            'status': random.choice(['Delivering', 'Idle', 'Returning', 'Maintenance']),
            'driver': f'Driver_{i+1}',
            'packages': random.randint(0, 15),
            'incident_risk': random.uniform(0.1, 0.9),
            'last_updated': datetime.now()
        })
    
    return pd.DataFrame(vehicles)

def generate_historical_data():
    """Generate historical trip data"""
    dates = pd.date_range(end=datetime.now(), periods=30, freq='D')
    data = []
    
    for date in dates:
        data.append({
            'date': date,
            'total_trips': random.randint(80, 150),
            'incidents': random.randint(2, 10),
            'avg_distance': random.uniform(15, 35),
            'fuel_consumption': random.uniform(200, 400),
            'on_time_delivery': random.uniform(85, 98)
        })
    
    return pd.DataFrame(data)

# =============================================================================
# SIDEBAR
# =============================================================================

st.sidebar.title("🚚 Fleet Control Center")
st.sidebar.markdown("---")

# Refresh rate
refresh_rate = st.sidebar.slider("Refresh Rate (seconds)", 1, 10, 5)

# Filters
st.sidebar.subheader("🔍 Filters")
status_filter = st.sidebar.multiselect(
    "Vehicle Status",
    ['Delivering', 'Idle', 'Returning', 'Maintenance'],
    default=['Delivering', 'Returning']
)

risk_filter = st.sidebar.slider(
    "Show vehicles with risk above:",
    0.0, 1.0, 0.5
)

# System stats
st.sidebar.markdown("---")
st.sidebar.subheader("⚙️ System Status")
st.sidebar.success("✓ ML Models: Active")
st.sidebar.success("✓ GPS Tracking: Online")
st.sidebar.success("✓ Route Optimizer: Ready")
st.sidebar.info(f"Last Update: {datetime.now().strftime('%H:%M:%S')}")

# =============================================================================
# MAIN DASHBOARD
# =============================================================================

# Header
col1, col2, col3 = st.columns([2, 1, 1])
with col1:
    st.title("🚛 Flipkart Fleet Optimization Dashboard")
    st.caption("Real-time monitoring and predictive analytics")
with col2:
    st.metric("Active Vehicles", "20/25", "5 in maintenance")
with col3:
    if st.button("🔄 Refresh Data"):
        st.rerun()

st.markdown("---")

# Load data
vehicles_df = generate_vehicle_data()
historical_df = generate_historical_data()

# Filter data
filtered_vehicles = vehicles_df[vehicles_df['status'].isin(status_filter)]
filtered_vehicles = filtered_vehicles[filtered_vehicles['incident_risk'] >= risk_filter]

# =============================================================================
# TAB 1: LIVE MONITORING
# =============================================================================

tab1, tab2, tab3, tab4 = st.tabs(["🗺️ Live Map", "📊 Analytics", "⚠️ Alerts", "📈 Reports"])

with tab1:
    st.subheader("Real-time Vehicle Tracking")
    
    # Key metrics
    col1, col2, col3, col4 = st.columns(4)
    
    with col1:
        high_risk = len(vehicles_df[vehicles_df['incident_risk'] > 0.7])
        st.metric("High Risk Vehicles", high_risk, f"{(high_risk/len(vehicles_df)*100):.1f}%")
    
    with col2:
        delivering = len(vehicles_df[vehicles_df['status'] == 'Delivering'])
        st.metric("Active Deliveries", delivering)
    
    with col3:
        avg_speed = vehicles_df['speed'].mean()
        st.metric("Avg Speed", f"{avg_speed:.1f} km/h")
    
    with col4:
        avg_fuel = vehicles_df['fuel_level'].mean()
        st.metric("Avg Fuel Level", f"{avg_fuel:.0f}%")
    
    st.markdown("---")
    
    # Map
    col1, col2 = st.columns([2, 1])
    
    with col1:
        # Create folium map
        m = folium.Map(
            location=[17.6869, 83.2185],
            zoom_start=12,
            tiles='OpenStreetMap'
        )
        
        # Add vehicle markers
        for idx, vehicle in filtered_vehicles.iterrows():
            # Color based on risk
            if vehicle['incident_risk'] > 0.7:
                color = 'red'
                icon = 'exclamation-triangle'
            elif vehicle['incident_risk'] > 0.5:
                color = 'orange'
                icon = 'warning'
            else:
                color = 'green'
                icon = 'check-circle'
            
            popup_html = f"""
                <b>{vehicle['vehicle_id']}</b><br>
                Status: {vehicle['status']}<br>
                Speed: {vehicle['speed']} km/h<br>
                Risk: {vehicle['incident_risk']:.1%}<br>
                Engine: {vehicle['engine_temp']}°C
            """
            
            folium.Marker(
                [vehicle['latitude'], vehicle['longitude']],
                popup=popup_html,
                icon=folium.Icon(color=color, icon=icon, prefix='fa')
            ).add_to(m)
        
        folium_static(m, width=800, height=500)
    
    with col2:
        st.subheader("Vehicle List")
        
        # Display vehicle table
        display_df = filtered_vehicles[['vehicle_id', 'status', 'speed', 'incident_risk']].copy()
        display_df['incident_risk'] = display_df['incident_risk'].apply(lambda x: f"{x:.1%}")
        
        st.dataframe(
            display_df,
            hide_index=True,
            height=450
        )

# =============================================================================
# TAB 2: ANALYTICS
# =============================================================================

with tab2:
    st.subheader("Fleet Performance Analytics")
    
    col1, col2 = st.columns(2)
    
    with col1:
        # Risk distribution
        fig_risk = px.histogram(
            vehicles_df,
            x='incident_risk',
            nbins=20,
            title='Incident Risk Distribution',
            labels={'incident_risk': 'Risk Score'},
            color_discrete_sequence=['#667eea']
        )
        fig_risk.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig_risk, use_container_width=True)
        
        # Speed distribution
        fig_speed = px.box(
            vehicles_df,
            x='status',
            y='speed',
            title='Speed Distribution by Status',
            color='status'
        )
        fig_speed.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig_speed, use_container_width=True)
    
    with col2:
        # Engine temperature gauge
        avg_temp = vehicles_df['engine_temp'].mean()
        fig_gauge = go.Figure(go.Indicator(
            mode="gauge+number+delta",
            value=avg_temp,
            domain={'x': [0, 1], 'y': [0, 1]},
            title={'text': "Avg Engine Temperature (°C)"},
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
        
        # Fuel levels
        fig_fuel = px.bar(
            vehicles_df.sort_values('fuel_level').head(10),
            x='vehicle_id',
            y='fuel_level',
            title='Top 10 Vehicles Needing Fuel',
            color='fuel_level',
            color_continuous_scale='RdYlGn'
        )
        fig_fuel.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig_fuel, use_container_width=True)
    
    # Historical trends
    st.markdown("---")
    st.subheader("30-Day Trends")
    
    col1, col2 = st.columns(2)
    
    with col1:
        fig_trips = px.line(
            historical_df,
            x='date',
            y=['total_trips', 'incidents'],
            title='Trips vs Incidents Over Time',
            labels={'value': 'Count', 'variable': 'Metric'}
        )
        fig_trips.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig_trips, use_container_width=True)
    
    with col2:
        fig_delivery = px.line(
            historical_df,
            x='date',
            y='on_time_delivery',
            title='On-Time Delivery Performance (%)',
            color_discrete_sequence=['#00cc96']
        )
        fig_delivery.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig_delivery, use_container_width=True)

# =============================================================================
# TAB 3: ALERTS
# =============================================================================

with tab3:
    st.subheader("⚠️ Active Alerts & Warnings")
    
    # High risk vehicles
    high_risk_vehicles = vehicles_df[vehicles_df['incident_risk'] > 0.7].sort_values('incident_risk', ascending=False)
    
    if len(high_risk_vehicles) > 0:
        st.error(f"🚨 {len(high_risk_vehicles)} vehicles require immediate attention!")
        
        for idx, vehicle in high_risk_vehicles.iterrows():
            with st.expander(f"❌ {vehicle['vehicle_id']} - Risk: {vehicle['incident_risk']:.1%}"):
                col1, col2, col3 = st.columns(3)
                
                with col1:
                    st.metric("Speed", f"{vehicle['speed']} km/h")
                    st.metric("Engine Temp", f"{vehicle['engine_temp']}°C")
                
                with col2:
                    st.metric("Fuel Level", f"{vehicle['fuel_level']}%")
                    st.metric("Status", vehicle['status'])
                
                with col3:
                    st.metric("Packages", vehicle['packages'])
                    st.metric("Driver", vehicle['driver'])
                
                # Action buttons
                col1, col2, col3 = st.columns(3)
                with col1:
                    if st.button(f"🔄 Reroute {vehicle['vehicle_id']}", key=f"reroute_{idx}"):
                        st.success("Rerouting initiated!")
                with col2:
                    if st.button(f"📞 Contact Driver", key=f"contact_{idx}"):
                        st.info("Driver notified")
                with col3:
                    if st.button(f"🛑 Request Stop", key=f"stop_{idx}"):
                        st.warning("Stop request sent")
    else:
        st.success("✅ All vehicles operating within normal parameters")
    
    # Medium risk
    medium_risk = vehicles_df[(vehicles_df['incident_risk'] > 0.5) & (vehicles_df['incident_risk'] <= 0.7)]
    
    if len(medium_risk) > 0:
        st.warning(f"⚠️ {len(medium_risk)} vehicles showing elevated risk")
        st.dataframe(
            medium_risk[['vehicle_id', 'status', 'incident_risk', 'engine_temp', 'speed']],
            hide_index=True
        )

# =============================================================================
# TAB 4: REPORTS
# =============================================================================

with tab4:
    st.subheader("📈 Performance Reports")
    
    # Summary stats
    col1, col2, col3, col4 = st.columns(4)
    
    with col1:
        total_trips = historical_df['total_trips'].sum()
        st.metric("Total Trips (30d)", f"{total_trips:,}")
    
    with col2:
        total_incidents = historical_df['incidents'].sum()
        incident_rate = (total_incidents / total_trips * 100)
        st.metric("Incident Rate", f"{incident_rate:.2f}%")
    
    with col3:
        avg_distance = historical_df['avg_distance'].mean()
        st.metric("Avg Distance/Trip", f"{avg_distance:.1f} km")
    
    with col4:
        total_fuel = historical_df['fuel_consumption'].sum()
        st.metric("Total Fuel Used", f"{total_fuel:.0f} L")
    
    st.markdown("---")
    
    # Detailed metrics
    col1, col2 = st.columns(2)
    
    with col1:
        st.subheader("Fleet Utilization")
        
        utilization_data = vehicles_df['status'].value_counts()
        fig_pie = px.pie(
            values=utilization_data.values,
            names=utilization_data.index,
            title='Vehicle Status Distribution'
        )
        fig_pie.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig_pie, use_container_width=True)
    
    with col2:
        st.subheader("Risk Analysis")
        
        risk_categories = pd.cut(
            vehicles_df['incident_risk'],
            bins=[0, 0.3, 0.7, 1.0],
            labels=['Low', 'Medium', 'High']
        ).value_counts()
        
        fig_bar = px.bar(
            x=risk_categories.index,
            y=risk_categories.values,
            title='Vehicles by Risk Category',
            labels={'x': 'Risk Level', 'y': 'Count'},
            color=risk_categories.values,
            color_continuous_scale='RdYlGn_r'
        )
        fig_bar.update_layout(
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            font_color='white'
        )
        st.plotly_chart(fig_bar, use_container_width=True)
    
    # Download report
    st.markdown("---")
    st.subheader("📥 Export Data")
    
    col1, col2 = st.columns(2)
    
    with col1:
        csv = vehicles_df.to_csv(index=False)
        st.download_button(
            "Download Vehicle Data (CSV)",
            csv,
            "vehicle_data.csv",
            "text/csv",
            key='download-csv'
        )
    
    with col2:
        csv_hist = historical_df.to_csv(index=False)
        st.download_button(
            "Download Historical Data (CSV)",
            csv_hist,
            "historical_data.csv",
            "text/csv",
            key='download-hist'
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
    st.caption(f"🕒 Last Updated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

# Auto refresh
time.sleep(refresh_rate)
st.rerun()
