from ortools.constraint_solver import routing_enums_pb2
from ortools.constraint_solver import pywrapcp
import math

class FleetOptimizer:
    def __init__(self):
        pass

    def create_data_model(self, locations, num_vehicles):
        """Stores the data for the problem."""
        data = {}
        # Convert lat/lon to a distance matrix (simplified as Euclidean for demo, or better Haversine)
        # For simplicity in this demo, we assume locations is a list of (lat, lon)
        # We will use value * 10000 to get integer distances
        
        size = len(locations)
        dist_matrix = [[0] * size for _ in range(size)]
        
        for i in range(size):
            for j in range(size):
                if i != j:
                    # Simple Euclidean approximation for speed
                    dist = math.sqrt((locations[i][0]-locations[j][0])**2 + (locations[i][1]-locations[j][1])**2)
                    dist_matrix[i][j] = int(dist * 100000) # Scale for integer
                    
        data['distance_matrix'] = dist_matrix
        data['num_vehicles'] = num_vehicles
        data['depot'] = 0
        return data

    def optimize_routes(self, vehicle_locations, delivery_locations):
        """
        Solves VRP.
        vehicle_locations: list of (lat, lon) where vehicles currently are (or depot).
        delivery_locations: list of (lat, lon) for tasks.
        """
        # Combine all locations: Index 0 is Depot (first vehicle location assumed as depot for VRP standard)
        # In a real dynamic VRP, this is complex. We will simplify:
        # All vehicles start at a central depot (or we treat their current pos as start).
        # Let's assume a single depot at the first location for this structure.
        
        all_locations = [vehicle_locations[0]] + delivery_locations
        data = self.create_data_model(all_locations, 4) # 4 vehicles
        
        manager = pywrapcp.RoutingIndexManager(len(data['distance_matrix']),
                                               data['num_vehicles'], data['depot'])
        
        routing = pywrapcp.RoutingModel(manager)

        def distance_callback(from_index, to_index):
            from_node = manager.IndexToNode(from_index)
            to_node = manager.IndexToNode(to_index)
            return data['distance_matrix'][from_node][to_node]

        transit_callback_index = routing.RegisterTransitCallback(distance_callback)
        routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)
        
        search_parameters = pywrapcp.DefaultRoutingSearchParameters()
        search_parameters.first_solution_strategy = (
            routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC)

        solution = routing.SolveWithParameters(search_parameters)
        
        result_routes = {}
        if solution:
            for vehicle_id in range(data['num_vehicles']):
                index = routing.Start(vehicle_id)
                route = []
                while not routing.IsEnd(index):
                    node_index = manager.IndexToNode(index)
                    # node_index maps back to all_locations index
                    if node_index < len(all_locations):
                         route.append(all_locations[node_index])
                    index = solution.Value(routing.NextVar(index))
                result_routes[f"Vehicle_{vehicle_id}"] = route
                
        return result_routes
