"""
Dynamic Routing and Re-routing System
Handles real-time route optimization during incidents
Author: Jathin Lalith Dachepalli
"""

import numpy as np
import pandas as pd
import folium
from folium import plugins
from geopy.distance import geodesic
from typing import Dict, List, Tuple, Optional
import json
from datetime import datetime
import yaml


class DynamicRouter:
    """Handle dynamic routing and incident-based re-routing"""
    
    def __init__(self, config_path: str = 'config.yaml'):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.routing_config = self.config['routing']
        self.geo_bounds = self.config['geo_bounds']
        self.reroute_log = []
    
    def calculate_route_distance(self, waypoints: List[Tuple[float, float]]) -> float:
        """Calculate total distance of a route"""
        
        total_distance = 0
        for i in range(len(waypoints) - 1):
            dist = geodesic(waypoints[i], waypoints[i+1]).kilometers
            total_distance += dist
        
        return total_distance
    
    def calculate_eta(self, distance_km: float, avg_speed_kmh: float = 40) -> float:
        """Calculate estimated time of arrival"""
        
        # Add 20% buffer for traffic and stops
        time_hours = (distance_km / avg_speed_kmh) * 1.2
        return time_hours * 60  # Return in minutes
    
    def find_alternative_route(self, current_location: Tuple[float, float],
                               destination: Tuple[float, float],
                               incident_location: Tuple[float, float],
                               incident_radius_km: float = 2.0) -> Dict:
        """Find alternative route avoiding incident area"""
        
        print(f"\n🔄 Finding alternative route...")
        print(f"   Current: {current_location}")
        print(f"   Destination: {destination}")
        print(f"   Incident: {incident_location}")
        
        # Original direct route
        original_distance = geodesic(current_location, destination).kilometers
        original_eta = self.calculate_eta(original_distance)
        
        # Check if incident is on direct path
        incident_on_path = self._is_point_near_line(
            incident_location, current_location, destination, incident_radius_km
        )
        
        if not incident_on_path:
            print("   ✓ Incident not on direct path, keeping original route")
            return {
                'route_changed': False,
                'original_distance': original_distance,
                'original_eta': original_eta,
                'new_distance': original_distance,
                'new_eta': original_eta,
                'waypoints': [current_location, destination],
                'reason': 'Incident not affecting direct route'
            }
        
        # Generate alternative waypoint to avoid incident
        alternative_waypoint = self._generate_detour_waypoint(
            current_location, destination, incident_location, incident_radius_km
        )
        
        # Calculate new route with detour
        new_waypoints = [current_location, alternative_waypoint, destination]
        new_distance = self.calculate_route_distance(new_waypoints)
        new_eta = self.calculate_eta(new_distance)
        
        extra_distance = new_distance - original_distance
        extra_time = new_eta - original_eta
        
        print(f"   ✓ Alternative route found")
        print(f"   Extra distance: {extra_distance:.2f} km")
        print(f"   Extra time: {extra_time:.1f} minutes")
        
        return {
            'route_changed': True,
            'original_distance': original_distance,
            'original_eta': original_eta,
            'new_distance': new_distance,
            'new_eta': new_eta,
            'extra_distance': extra_distance,
            'extra_time': extra_time,
            'waypoints': new_waypoints,
            'detour_point': alternative_waypoint,
            'reason': 'Incident on direct path - detour required'
        }
    
    def _is_point_near_line(self, point: Tuple[float, float],
                           line_start: Tuple[float, float],
                           line_end: Tuple[float, float],
                           threshold_km: float) -> bool:
        """Check if a point is near a line segment"""
        
        # Calculate perpendicular distance from point to line
        # Using cross product method
        
        # Convert to numpy arrays
        p = np.array(point)
        a = np.array(line_start)
        b = np.array(line_end)
        
        # Vector from a to b
        ab = b - a
        # Vector from a to p
        ap = p - a
        
        # Project ap onto ab
        ab_len = np.linalg.norm(ab)
        if ab_len == 0:
            return False
        
        # Normalized projection
        t = np.dot(ap, ab) / (ab_len ** 2)
        t = np.clip(t, 0, 1)
        
        # Closest point on line
        closest = a + t * ab
        
        # Distance from point to closest point on line
        distance = geodesic(point, tuple(closest)).kilometers
        
        return distance < threshold_km
    
    def _generate_detour_waypoint(self, start: Tuple[float, float],
                                  end: Tuple[float, float],
                                  incident: Tuple[float, float],
                                  buffer_km: float) -> Tuple[float, float]:
        """Generate a detour waypoint to avoid incident"""
        
        # Calculate midpoint between start and end
        mid_lat = (start[0] + end[0]) / 2
        mid_lon = (start[1] + end[1]) / 2
        
        # Calculate perpendicular offset
        # Determine which side to detour (away from incident)
        lat_diff = end[0] - start[0]
        lon_diff = end[1] - start[1]
        
        # Perpendicular direction
        perp_lat = -lon_diff
        perp_lon = lat_diff
        
        # Normalize
        length = np.sqrt(perp_lat**2 + perp_lon**2)
        if length > 0:
            perp_lat /= length
            perp_lon /= length
        
        # Check which side the incident is on
        incident_side = ((incident[0] - start[0]) * perp_lat + 
                        (incident[1] - start[1]) * perp_lon)
        
        # Detour on opposite side
        if incident_side > 0:
            perp_lat = -perp_lat
            perp_lon = -perp_lon
        
        # Add offset (approximately buffer_km * 2)
        # Convert km to degrees (rough approximation)
        offset_deg = buffer_km * 2 / 111
        
        detour_lat = mid_lat + perp_lat * offset_deg
        detour_lon = mid_lon + perp_lon * offset_deg
        
        # Keep within geographic bounds
        detour_lat = np.clip(detour_lat, self.geo_bounds['lat_min'], 
                            self.geo_bounds['lat_max'])
        detour_lon = np.clip(detour_lon, self.geo_bounds['lon_min'], 
                            self.geo_bounds['lon_max'])
        
        return (detour_lat, detour_lon)
    
    def trigger_reroute(self, vehicle_id: str, incident_probability: float,
                       current_location: Tuple[float, float],
                       destination: Tuple[float, float],
                       incident_location: Tuple[float, float]) -> Optional[Dict]:
        """Trigger re-routing if incident probability exceeds threshold"""
        
        if incident_probability < self.routing_config['incident_threshold']:
            return None
        
        print(f"\n⚠️  HIGH INCIDENT PROBABILITY DETECTED: {incident_probability:.2%}")
        print(f"   Vehicle: {vehicle_id}")
        
        # Find alternative route
        reroute_result = self.find_alternative_route(
            current_location, destination, incident_location
        )
        
        # Log reroute event
        event = {
            'timestamp': datetime.now().isoformat(),
            'vehicle_id': vehicle_id,
            'incident_probability': incident_probability,
            'current_location': current_location,
            'destination': destination,
            'incident_location': incident_location,
            'reroute_result': reroute_result
        }
        
        self.reroute_log.append(event)
        
        # Save to log file
        with open('logs/rerouting_events.log', 'a') as f:
            f.write(json.dumps(event) + '\n')
        
        return reroute_result
    
    def create_route_map(self, route_data: Dict, 
                        save_path: str = 'logs/route_map.html') -> folium.Map:
        """Create interactive map visualization of routes"""
        
        # Center map on midpoint
        waypoints = route_data['waypoints']
        center_lat = np.mean([w[0] for w in waypoints])
        center_lon = np.mean([w[1] for w in waypoints])
        
        # Create map
        m = folium.Map(
            location=[center_lat, center_lon],
            zoom_start=12,
            tiles='OpenStreetMap'
        )
        
        # Add original route if rerouted
        if route_data['route_changed']:
            original_points = [waypoints[0], waypoints[-1]]
            folium.PolyLine(
                original_points,
                color='red',
                weight=3,
                opacity=0.5,
                popup='Original Route (Blocked)'
            ).add_to(m)
            
            # Add incident marker
            if 'incident_location' in route_data:
                folium.Marker(
                    route_data['incident_location'],
                    popup='⚠️ Incident Area',
                    icon=folium.Icon(color='red', icon='warning-sign')
                ).add_to(m)
            
            # Add detour point
            if 'detour_point' in route_data:
                folium.Marker(
                    route_data['detour_point'],
                    popup='🔄 Detour Point',
                    icon=folium.Icon(color='orange', icon='info-sign')
                ).add_to(m)
        
        # Add new/active route
        folium.PolyLine(
            waypoints,
            color='green' if route_data['route_changed'] else 'blue',
            weight=4,
            opacity=0.8,
            popup=f"Active Route ({route_data['new_distance']:.2f} km)"
        ).add_to(m)
        
        # Add start marker
        folium.Marker(
            waypoints[0],
            popup='📍 Current Location',
            icon=folium.Icon(color='green', icon='play')
        ).add_to(m)
        
        # Add destination marker
        folium.Marker(
            waypoints[-1],
            popup='🎯 Destination',
            icon=folium.Icon(color='blue', icon='flag')
        ).add_to(m)
        
        # Add route info box
        info_html = f"""
        <div style="position: fixed; 
                    top: 10px; right: 10px; 
                    width: 250px; 
                    background-color: white; 
                    border: 2px solid grey; 
                    z-index: 9999; 
                    font-size: 14px;
                    padding: 10px;">
        <h4>Route Information</h4>
        <b>Distance:</b> {route_data['new_distance']:.2f} km<br>
        <b>ETA:</b> {route_data['new_eta']:.1f} minutes<br>
        <b>Status:</b> {'Rerouted' if route_data['route_changed'] else 'Original'}<br>
        """
        
        if route_data['route_changed']:
            info_html += f"""
            <br><b style="color: red;">Detour Details:</b><br>
            Extra Distance: {route_data['extra_distance']:.2f} km<br>
            Extra Time: {route_data['extra_time']:.1f} min
            """
        
        info_html += "</div>"
        
        m.get_root().html.add_child(folium.Element(info_html))
        
        # Save map
        m.save(save_path)
        print(f"\n📍 Route map saved to: {save_path}")
        
        return m
    
    def get_reroute_statistics(self) -> Dict:
        """Get statistics about rerouting events"""
        
        if not self.reroute_log:
            return {
                'total_reroutes': 0,
                'avg_extra_distance': 0,
                'avg_extra_time': 0,
                'total_incidents_avoided': 0
            }
        
        reroutes_only = [e for e in self.reroute_log 
                        if e['reroute_result']['route_changed']]
        
        if not reroutes_only:
            return {
                'total_reroutes': 0,
                'avg_extra_distance': 0,
                'avg_extra_time': 0,
                'total_incidents_avoided': 0
            }
        
        avg_extra_dist = np.mean([
            e['reroute_result']['extra_distance'] for e in reroutes_only
        ])
        
        avg_extra_time = np.mean([
            e['reroute_result']['extra_time'] for e in reroutes_only
        ])
        
        stats = {
            'total_reroutes': len(reroutes_only),
            'avg_extra_distance': avg_extra_dist,
            'avg_extra_time': avg_extra_time,
            'total_incidents_avoided': len(reroutes_only)
        }
        
        return stats