"""
Unit Tests for Routing Module
Author: Jathin Lalith Dachepalli
"""

import unittest
import numpy as np
import sys
sys.path.append('..')

from src.routing.dynamic_router import DynamicRouter


class TestDynamicRouter(unittest.TestCase):
    """Test cases for DynamicRouter"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.router = DynamicRouter()
        
        self.current_location = (12.9716, 77.5946)
        self.destination = (13.0358, 77.5970)
        self.incident_location = (13.0037, 77.5749)
    
    def test_route_distance_calculation(self):
        """Test route distance calculation"""
        waypoints = [
            (12.9716, 77.5946),
            (13.0358, 77.5970)
        ]
        
        distance = self.router.calculate_route_distance(waypoints)
        
        self.assertGreater(distance, 0)
        self.assertIsInstance(distance, float)
    
    def test_eta_calculation(self):
        """Test ETA calculation"""
        eta = self.router.calculate_eta(distance_km=50, avg_speed_kmh=40)
        
        self.assertGreater(eta, 0)
        self.assertIsInstance(eta, float)
    
    def test_alternative_route_finding(self):
        """Test alternative route finding"""
        result = self.router.find_alternative_route(
            self.current_location,
            self.destination,
            self.incident_location,
            incident_radius_km=2.0
        )
        
        # Check result structure
        self.assertIn('route_changed', result)
        self.assertIn('original_distance', result)
        self.assertIn('new_distance', result)
        self.assertIn('waypoints', result)
        
        # Check waypoints
        self.assertGreaterEqual(len(result['waypoints']), 2)
    
    def test_point_near_line_detection(self):
        """Test point-near-line detection"""
        line_start = (12.9716, 77.5946)
        line_end = (13.0358, 77.5970)
        
        # Point on line
        point_on_line = (13.0037, 77.5958)
        is_near = self.router._is_point_near_line(
            point_on_line, line_start, line_end, threshold_km=1.0
        )
        self.assertTrue(is_near)
        
        # Point far from line
        point_far = (12.8000, 77.4000)
        is_near = self.router._is_point_near_line(
            point_far, line_start, line_end, threshold_km=1.0
        )
        self.assertFalse(is_near)
    
    def test_reroute_trigger(self):
        """Test reroute triggering"""
        result = self.router.trigger_reroute(
            vehicle_id='VEH_001',
            incident_probability=0.85,
            current_location=self.current_location,
            destination=self.destination,
            incident_location=self.incident_location
        )
        
        self.assertIsNotNone(result)
        self.assertIn('waypoints', result)


if __name__ == '__main__':
    unittest.main()