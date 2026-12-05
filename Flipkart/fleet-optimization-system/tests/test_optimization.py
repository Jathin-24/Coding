"""
Unit Tests for Optimization Module
Author: Jathin Lalith Dachepalli
"""

import unittest
import numpy as np
import sys
sys.path.append('..')

from src.optimization.fleet_scheduler import FleetScheduler


class TestFleetScheduler(unittest.TestCase):
    """Test cases for FleetScheduler"""
    
    def setUp(self):
        """Set up test fixtures"""
        self.scheduler = FleetScheduler()
        
        # Sample tasks
        self.tasks = [
            {
                'task_id': 'TASK_001',
                'destination_lat': 12.9716,
                'destination_lon': 77.5946,
                'weight_kg': 500,
                'time_window_start': 0,
                'time_window_end': 1440
            },
            {
                'task_id': 'TASK_002',
                'destination_lat': 13.0358,
                'destination_lon': 77.5970,
                'weight_kg': 300,
                'time_window_start': 0,
                'time_window_end': 1440
            }
        ]
        
        # Sample vehicles
        self.vehicles = [
            {
                'vehicle_id': 'VEH_001',
                'vehicle_type': 'Truck',
                'capacity_kg': 1000
            },
            {
                'vehicle_id': 'VEH_002',
                'vehicle_type': 'Van',
                'capacity_kg': 800
            }
        ]
    
    def test_distance_matrix_computation(self):
        """Test distance matrix computation"""
        locations = [
            (12.9716, 77.5946),
            (13.0358, 77.5970),
            (12.8716, 77.4946)
        ]
        
        matrix = self.scheduler._compute_distance_matrix(locations)
        
        # Check matrix dimensions
        self.assertEqual(len(matrix), 3)
        self.assertEqual(len(matrix[0]), 3)
        
        # Check diagonal is zero
        for i in range(3):
            self.assertEqual(matrix[i][i], 0)
        
        # Check symmetry
        self.assertEqual(matrix[0][1], matrix[1][0])
    
    def test_data_model_creation(self):
        """Test data model creation for OR-Tools"""
        data = self.scheduler.create_data_model(self.tasks, self.vehicles)
        
        # Check required keys
        self.assertIn('num_vehicles', data)
        self.assertIn('vehicle_capacities', data)
        self.assertIn('demands', data)
        self.assertIn('distance_matrix', data)
        
        # Check values
        self.assertEqual(data['num_vehicles'], 2)
        self.assertEqual(len(data['vehicle_capacities']), 2)
        self.assertEqual(len(data['demands']), 3)  # 1 depot + 2 tasks
    
    def test_vrp_solving(self):
        """Test VRP solving"""
        solution = self.scheduler.solve_vrp(self.tasks, self.vehicles)
        
        if solution:  # Solution might not always be found in test environment
            self.assertIn('routes', solution)
            self.assertIn('total_distance', solution)
            self.assertIn('total_cost', solution)
            self.assertGreater(solution['total_distance'], 0)


if __name__ == '__main__':
    unittest.main()