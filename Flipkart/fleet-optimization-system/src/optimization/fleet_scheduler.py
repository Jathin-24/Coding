"""
Fleet Scheduling Optimization
Uses Google OR-Tools for Vehicle Routing Problem (VRP)
Author: Jathin Lalith Dachepalli
"""

import numpy as np
import pandas as pd
from ortools.constraint_solver import routing_enums_pb2
from ortools.constraint_solver import pywrapcp
from typing import Dict, List, Tuple
import yaml
from datetime import datetime, timedelta


class FleetScheduler:
    """Optimize vehicle-to-task assignment"""
    
    def __init__(self, config_path: str = 'config.yaml'):
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
        
        self.opt_config = self.config['optimization']
    
    def create_data_model(self, tasks: List[Dict], vehicles: List[Dict]) -> Dict:
        """Create data model for OR-Tools"""
        
        data = {}
        
        # Number of vehicles
        data['num_vehicles'] = len(vehicles)
        
        # Vehicle capacities
        data['vehicle_capacities'] = [v['capacity_kg'] for v in vehicles]
        
        # Task demands
        data['demands'] = [0] + [t['weight_kg'] for t in tasks]  # 0 for depot
        
        # Distance matrix (simplified - using Euclidean distance)
        locations = [(12.9716, 77.5946)]  # Depot (Bangalore center)
        locations += [(t['destination_lat'], t['destination_lon']) for t in tasks]
        
        data['distance_matrix'] = self._compute_distance_matrix(locations)
        
        # Time windows (start_time, end_time)
        data['time_windows'] = [(0, 24*60)]  # Depot open all day
        for task in tasks:
            start = task.get('time_window_start', 0)
            end = task.get('time_window_end', 24*60)
            data['time_windows'].append((start, end))
        
        # Depot index
        data['depot'] = 0
        
        return data
    
    def _compute_distance_matrix(self, locations: List[Tuple]) -> List[List[int]]:
        """Compute distance matrix between all locations"""
        
        n = len(locations)
        matrix = [[0] * n for _ in range(n)]
        
        for i in range(n):
            for j in range(n):
                if i != j:
                    # Haversine distance in km
                    lat1, lon1 = locations[i]
                    lat2, lon2 = locations[j]
                    
                    R = 6371  # Earth radius in km
                    
                    dlat = np.radians(lat2 - lat1)
                    dlon = np.radians(lon2 - lon1)
                    
                    a = (np.sin(dlat/2)**2 + 
                         np.cos(np.radians(lat1)) * np.cos(np.radians(lat2)) * 
                         np.sin(dlon/2)**2)
                    c = 2 * np.arctan2(np.sqrt(a), np.sqrt(1-a))
                    
                    distance = R * c
                    matrix[i][j] = int(distance * 1000)  # Convert to meters
        
        return matrix
    
    def solve_vrp(self, tasks: List[Dict], vehicles: List[Dict]) -> Dict:
        """Solve Vehicle Routing Problem"""
        
        print("\n🚚 Solving Fleet Scheduling Optimization...")
        
        data = self.create_data_model(tasks, vehicles)
        
        # Create routing model
        manager = pywrapcp.RoutingIndexManager(
            len(data['distance_matrix']),
            data['num_vehicles'],
            data['depot']
        )
        
        routing = pywrapcp.RoutingModel(manager)
        
        # Create distance callback
        def distance_callback(from_index, to_index):
            from_node = manager.IndexToNode(from_index)
            to_node = manager.IndexToNode(to_index)
            return data['distance_matrix'][from_node][to_node]
        
        transit_callback_index = routing.RegisterTransitCallback(distance_callback)
        routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)
        
        # Add capacity constraints
        def demand_callback(from_index):
            from_node = manager.IndexToNode(from_index)
            return data['demands'][from_node]
        
        demand_callback_index = routing.RegisterUnaryTransitCallback(demand_callback)
        
        routing.AddDimensionWithVehicleCapacity(
            demand_callback_index,
            0,  # null capacity slack
            data['vehicle_capacities'],
            True,  # start cumul to zero
            'Capacity'
        )
        
        # Set search parameters
        search_parameters = pywrapcp.DefaultRoutingSearchParameters()
        search_parameters.first_solution_strategy = (
            routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
        )
        search_parameters.local_search_metaheuristic = (
            routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
        )
        search_parameters.time_limit.FromSeconds(30)
        
        # Solve
        solution = routing.SolveWithParameters(search_parameters)
        
        if solution:
            result = self._extract_solution(data, manager, routing, solution, vehicles, tasks)
            print(f"✓ Optimization complete!")
            print(f"  Total distance: {result['total_distance']:.2f} km")
            print(f"  Total cost: ₹{result['total_cost']:.2f}")
            print(f"  Vehicles used: {result['num_vehicles_used']}/{data['num_vehicles']}")
            return result
        else:
            print("✗ No solution found!")
            return None
    
    def _extract_solution(self, data: Dict, manager, routing, solution,
                         vehicles: List[Dict], tasks: List[Dict]) -> Dict:
        """Extract solution from OR-Tools"""
        
        total_distance = 0
        total_load = 0
        routes = []
        
        for vehicle_id in range(data['num_vehicles']):
            index = routing.Start(vehicle_id)
            route = {
                'vehicle_id': vehicles[vehicle_id]['vehicle_id'],
                'vehicle_type': vehicles[vehicle_id]['vehicle_type'],
                'tasks': [],
                'distance_km': 0,
                'load_kg': 0
            }
            
            # FIXED: These variables need to be inside the loop
            route_distance = 0
            route_load = 0
            
            while not routing.IsEnd(index):
                node_index = manager.IndexToNode(index)
                route_load += data['demands'][node_index]
                
                if node_index > 0:  # Not depot
                    task_index = node_index - 1
                    route['tasks'].append({
                        'task_id': tasks[task_index]['task_id'],
                        'destination': (
                            tasks[task_index]['destination_lat'],
                            tasks[task_index]['destination_lon']
                        ),
                        'weight_kg': tasks[task_index]['weight_kg']
                    })
                
                previous_index = index
                index = solution.Value(routing.NextVar(index))
                route_distance += routing.GetArcCostForVehicle(
                    previous_index, index, vehicle_id
                )
            
            if route['tasks']:  # Only include routes with tasks
                route['distance_km'] = route_distance / 1000
                route['load_kg'] = route_load
                routes.append(route)
                
                total_distance += route_distance
                total_load += route_load
        
        # FIXED: This needs to be at the correct indentation level
        # Calculate total cost
        fuel_cost = (total_distance / 1000) * self.opt_config['fuel_cost_per_km']
        
        result = {
            'routes': routes,
            'total_distance': total_distance / 1000,  # Convert to km
            'total_load': total_load,
            'total_cost': fuel_cost,
            'num_vehicles_used': len(routes)
        }
        
        return result
    
    def print_routes(self, solution: Dict):
        """Print optimized routes"""
        
        print("\n" + "="*80)
        print("OPTIMIZED ROUTES")
        print("="*80)
        
        for i, route in enumerate(solution['routes'], 1):
            print(f"\nRoute {i}: {route['vehicle_id']} ({route['vehicle_type']})")
            print(f"  Distance: {route['distance_km']:.2f} km")
            print(f"  Load: {route['load_kg']} kg")
            print(f"  Tasks: {len(route['tasks'])}")
            
            for j, task in enumerate(route['tasks'], 1):
                print(f"    {j}. Task {task['task_id']} → {task['destination']}")
        
        print("\n" + "="*80)
        print(f"Total Distance: {solution['total_distance']:.2f} km")
        print(f"Total Cost: ₹{solution['total_cost']:.2f}")
        print("="*80 + "\n")