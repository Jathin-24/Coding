"""
Real-time Fleet Monitoring Dashboard
Author: Jathin Lalith Dachepalli
"""

import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime, timedelta
import sys
import time
import os

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)


from src.models.incident_predictor import IncidentPredictor
from src.optimization.fleet_scheduler import FleetScheduler
from src.routing.dynamic_router import DynamicRouter
from src.data_generation.stream_generator import RealTimeStreamGenerator

# Page configuration
st.set_page_config(
    page_title="Fleet Optimization Dashboard",
    page_icon="🚚",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown("""
<style>
    .main-header {
        font-size: 2.5rem;
        color: #1f77b4;
        text-align: center;
        padding: 1rem;
    }
    .metric-card {
        background-color: #f0f2f6;
        padding: 1rem;
        border-radius: 0.5rem;
        margin: 0.5rem 0;
    }
    .alert-high {
        background-color: #ff4b4b;
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        font-weight: bold;
    }
    .alert-medium {
        background-color: #ffa500;
        color: white;
        padding: 1rem;
        border-radius: 0.5rem;
        font-weight: bold;
    }
    .alert-low {
        background-color: #90ee90;
        color: black;
        padding: 1rem;
        border-radius: 0.5rem;
        font-weight: bold;
    }
</style>
""", unsafe_allow_html=True)


class FleetDashboard:
    """Main dashboard class"""
    
    def __init__(self):
        self.predictor = None
        self.scheduler = FleetScheduler()
        self.router = DynamicRouter()
        self.streamer = RealTimeStreamGenerator()
        
        # Initialize session state
        if 'dashboard_data' not in st.session_state:
            st.session_state.dashboard_data = self.generate_sample_data()
        
        if 'alerts' not in st.session_state:
            st.session_state.alerts = []
    
    def generate_sample_data(self) -> pd.DataFrame:
        """Generate sample real-time data"""
        num_vehicles = 20
        data = []
        
        for i in range(num_vehicles):
            vehicle_data = self.streamer.generate_stream_data(f'VEH_{i+1:03d}')
            # Add incident probability
            vehicle_data['incident_probability'] = np.random.uniform(0, 1)
            data.append(vehicle_data)
        
        return pd.DataFrame(data)
    
    def load_models(self):
        """Load trained models"""
        if self.predictor is None:
            with st.spinner("Loading ML models..."):
                self.predictor = IncidentPredictor()
                try:
                    self.predictor.load_models(version='v1')
                    st.success("✓ Models loaded successfully")
                except:
                    st.warning("⚠️ Models not found. Please train models first.")
    
    def render_header(self):
        """Render dashboard header"""
        st.markdown('<h1 class="main-header">🚚 Fleet Optimization & Incident Prediction System</h1>', 
                   unsafe_allow_html=True)
        st.markdown("---")
        
        # Real-time clock
        col1, col2, col3 = st.columns([1, 2, 1])
        with col2:
            st.markdown(f"**Current Time:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    def render_kpi_metrics(self, data: pd.DataFrame):
        """Render key performance indicators"""
        col1, col2, col3, col4, col5 = st.columns(5)
        
        with col1:
            st.metric(
                label="🚛 Active Vehicles",
                value=len(data),
                delta=f"{len(data[data['speed_kmh'] > 0])} moving"
            )
        
        with col2:
            avg_speed = data['speed_kmh'].mean()
            st.metric(
                label="⚡ Avg Speed",
                value=f"{avg_speed:.1f} km/h",
                delta=f"{avg_speed - 45:.1f} km/h"
            )
        
        with col3:
            high_risk = len(data[data['incident_probability'] > 0.7])
            st.metric(
                label="⚠️ High Risk Vehicles",
                value=high_risk,
                delta=f"{(high_risk/len(data)*100):.1f}%",
                delta_color="inverse"
            )
        
        with col4:
            avg_fuel = data['fuel_level_percent'].mean()
            st.metric(
                label="⛽ Avg Fuel Level",
                value=f"{avg_fuel:.1f}%",
                delta=f"{avg_fuel - 50:.1f}%"
            )
        
        with col5:
            fleet_efficiency = data[data['speed_kmh'] > 30]['speed_kmh'].count() / len(data) * 100
            st.metric(
                label="📊 Fleet Efficiency",
                value=f"{fleet_efficiency:.1f}%",
                delta="Optimal" if fleet_efficiency > 70 else "Below Target"
            )
    
    def render_incident_alerts(self, data: pd.DataFrame):
        """Render incident alert panel"""
        st.subheader("⚠️ Active Incident Alerts")
        
        high_risk_vehicles = data[data['incident_probability'] > 0.7].sort_values(
            'incident_probability', ascending=False
        )
        
        if len(high_risk_vehicles) == 0:
            st.success("✓ No high-risk incidents detected")
        else:
            for _, vehicle in high_risk_vehicles.iterrows():
                risk_level = vehicle['incident_probability']
                
                if risk_level > 0.9:
                    alert_class = 'alert-high'
                    icon = '🔴'
                elif risk_level > 0.7:
                    alert_class = 'alert-medium'
                    icon = '🟡'
                else:
                    alert_class = 'alert-low'
                    icon = '🟢'
                
                st.markdown(f"""
                <div class="{alert_class}">
                    {icon} <b>{vehicle['vehicle_id']}</b> - Incident Probability: {risk_level:.1%}<br>
                    Location: ({vehicle['latitude']:.4f}, {vehicle['longitude']:.4f})<br>
                    Speed: {vehicle['speed_kmh']:.1f} km/h | Engine Temp: {vehicle['engine_temp_celsius']:.1f}°C
                </div>
                """, unsafe_allow_html=True)
                
                st.write("")
    
    def render_map(self, data: pd.DataFrame):
        """Render interactive map"""
        st.subheader("📍 Live Vehicle Tracking")
        
        # Create color scale based on incident probability
        data['color'] = data['incident_probability'].apply(
            lambda x: 'red' if x > 0.7 else ('orange' if x > 0.5 else 'green')
        )
        
        # Create map using plotly
        fig = px.scatter_mapbox(
            data,
            lat='latitude',
            lon='longitude',
            color='incident_probability',
            size='speed_kmh',
            hover_name='vehicle_id',
            hover_data={
                'speed_kmh': ':.1f',
                'incident_probability': ':.2%',
                'engine_temp_celsius': ':.1f',
                'fuel_level_percent': ':.1f'
            },
            color_continuous_scale='RdYlGn_r',
            size_max=15,
            zoom=11
        )
        
        fig.update_layout(
            mapbox_style="open-street-map",
            height=500,
            margin={"r": 0, "t": 0, "l": 0, "b": 0}
        )
        
        st.plotly_chart(fig, use_container_width=True)
    
    def render_charts(self, data: pd.DataFrame):
        """Render analysis charts"""
        col1, col2 = st.columns(2)
        
        with col1:
            st.subheader("📈 Incident Probability Distribution")
            fig = px.histogram(
                data,
                x='incident_probability',
                nbins=20,
                color_discrete_sequence=['#1f77b4']
            )
            fig.update_layout(
                xaxis_title="Incident Probability",
                yaxis_title="Number of Vehicles",
                showlegend=False
            )
            st.plotly_chart(fig, use_container_width=True)
        
        with col2:
            st.subheader("🌡️ Engine Temperature vs Speed")
            fig = px.scatter(
                data,
                x='speed_kmh',
                y='engine_temp_celsius',
                color='incident_probability',
                size='fuel_level_percent',
                hover_name='vehicle_id',
                color_continuous_scale='RdYlGn_r'
            )
            fig.update_layout(
                xaxis_title="Speed (km/h)",
                yaxis_title="Engine Temperature (°C)"
            )
            st.plotly_chart(fig, use_container_width=True)
        
        # Additional charts
        col3, col4 = st.columns(2)
        
        with col3:
            st.subheader("🚦 Traffic Index by Vehicle")
            fig = px.bar(
                data.sort_values('traffic_index', ascending=False).head(15),
                x='vehicle_id',
                y='traffic_index',
                color='traffic_index',
                color_continuous_scale='Reds'
            )
            fig.update_layout(xaxis_title="Vehicle ID", yaxis_title="Traffic Index")
            st.plotly_chart(fig, use_container_width=True)
        
        with col4:
            st.subheader("⛽ Fuel Levels")
            fig = px.bar(
                data.sort_values('fuel_level_percent'),
                x='vehicle_id',
                y='fuel_level_percent',
                color='fuel_level_percent',
                color_continuous_scale='RdYlGn'
            )
            fig.update_layout(xaxis_title="Vehicle ID", yaxis_title="Fuel Level (%)")
            st.plotly_chart(fig, use_container_width=True)
    
    def render_driver_behavior(self, data: pd.DataFrame):
        """Render driver behavior analysis"""
        st.subheader("🚗 Driver Behavior Analysis")
        
        # Calculate behavior score
        data['behavior_score'] = (
            data['harsh_braking'] * 2 +
            data['harsh_acceleration'] * 2 +
            data['idle_time_secs'] * 0.01
        )
        
        col1, col2 = st.columns(2)
        
        with col1:
            # Top risky drivers
            risky_drivers = data.nlargest(10, 'behavior_score')[
                ['vehicle_id', 'harsh_braking', 'harsh_acceleration', 'behavior_score']
            ]
            st.write("**Top 10 Risky Drivers**")
            st.dataframe(risky_drivers, use_container_width=True)
        
        with col2:
            # Behavior scatter
            fig = px.scatter(
                data,
                x='harsh_braking',
                y='harsh_acceleration',
                size='behavior_score',
                color='incident_probability',
                hover_name='vehicle_id',
                color_continuous_scale='RdYlGn_r'
            )
            fig.update_layout(
                xaxis_title="Harsh Braking Events",
                yaxis_title="Harsh Acceleration Events"
            )
            st.plotly_chart(fig, use_container_width=True)
    
    def render_data_table(self, data: pd.DataFrame):
        """Render data table"""
        st.subheader("📋 Detailed Vehicle Data")
        
        # Filter options
        col1, col2, col3 = st.columns(3)
        
        with col1:
            risk_filter = st.selectbox(
                "Filter by Risk Level",
                ["All", "High (>70%)", "Medium (50-70%)", "Low (<50%)"]
            )
        
        with col2:
            speed_filter = st.slider("Minimum Speed (km/h)", 0, 100, 0)
        
        with col3:
            fuel_filter = st.slider("Minimum Fuel (%)", 0, 100, 0)
        
        # Apply filters
        filtered_data = data.copy()
        
        if risk_filter == "High (>70%)":
            filtered_data = filtered_data[filtered_data['incident_probability'] > 0.7]
        elif risk_filter == "Medium (50-70%)":
            filtered_data = filtered_data[
                (filtered_data['incident_probability'] >= 0.5) &
                (filtered_data['incident_probability'] <= 0.7)
            ]
        elif risk_filter == "Low (<50%)":
            filtered_data = filtered_data[filtered_data['incident_probability'] < 0.5]
        
        filtered_data = filtered_data[
            (filtered_data['speed_kmh'] >= speed_filter) &
            (filtered_data['fuel_level_percent'] >= fuel_filter)
        ]
        
        # Display filtered data
        st.dataframe(
            filtered_data[[
                'vehicle_id', 'speed_kmh', 'engine_temp_celsius',
'incident_probability', 'fuel_level_percent', 'traffic_index',
'weather', 'road_type'
]].style.background_gradient(subset=['incident_probability'], cmap='RdYlGn_r'),
use_container_width=True
)
        st.write(f"Showing {len(filtered_data)} of {len(data)} vehicles")

    def run(self):
        """Run the dashboard"""
        
        # Sidebar
        with st.sidebar:
            st.image("https://img.icons8.com/clouds/200/truck.png", width=150)
            st.title("Control Panel")
            
            # Load models button
            if st.button("🔄 Load ML Models"):
                self.load_models()
            
            st.markdown("---")
            
            # Refresh controls
            st.subheader("⚙️ Settings")
            auto_refresh = st.checkbox("Auto Refresh", value=False)
            refresh_interval = st.slider("Refresh Interval (seconds)", 5, 60, 10)
            
            if st.button("🔄 Refresh Data Now") or auto_refresh:
                st.session_state.dashboard_data = self.generate_sample_data()
                st.rerun()
            
            st.markdown("---")
            
            # Statistics
            st.subheader("📊 System Statistics")
            data = st.session_state.dashboard_data
            st.write(f"**Total Vehicles:** {len(data)}")
            st.write(f"**High Risk:** {len(data[data['incident_probability'] > 0.7])}")
            st.write(f"**Avg Speed:** {data['speed_kmh'].mean():.1f} km/h")
            st.write(f"**Avg Fuel:** {data['fuel_level_percent'].mean():.1f}%")
        
        # Main content
        self.render_header()
        
        data = st.session_state.dashboard_data
        
        # KPIs
        self.render_kpi_metrics(data)
        
        st.markdown("---")
        
        # Alerts
        col1, col2 = st.columns([1, 2])
        with col1:
            self.render_incident_alerts(data)
        
        with col2:
            self.render_map(data)
        
        st.markdown("---")
        
        # Charts
        self.render_charts(data)
        
        st.markdown("---")
        
        # Driver behavior
        self.render_driver_behavior(data)
        
        st.markdown("---")
        
        # Data table
        self.render_data_table(data)
        
        # Footer
        st.markdown("---")
        st.markdown(
            "<div style='text-align: center; color: gray;'>"
            "Fleet Optimization System | Developed by Jathin Lalith Dachepalli | "
            f"Last Updated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
            "</div>",
            unsafe_allow_html=True
        )


if __name__ == "__main__":
    dashboard = FleetDashboard()
    dashboard.run()