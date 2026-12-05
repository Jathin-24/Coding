import * as Location from 'expo-location';
import { Platform } from 'react-native';

const PROXIMITY_RADIUS = 500; // meters
const LOCATION_UPDATE_INTERVAL = 10000; // 10 seconds
const DISTANCE_INTERVAL = 50; // 50 meters

class LocationService {
  async requestForegroundPermission() {
    try {
      if (Platform.OS === 'web') return true;
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Location permission error:', error);
      return false;
    }
  }

  async requestBackgroundPermission() {
    try {
      if (Platform.OS === 'web') return true;
      const { status } = await Location.requestBackgroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Background location error:', error);
      return false;
    }
  }

  async getCurrentLocation() {
    try {
      const hasPermission = await this.requestForegroundPermission();
      if (!hasPermission) {
        throw new Error('Location permission denied');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp,
      };
    } catch (error) {
      console.error('Get location error:', error);
      throw error;
    }
  }

  // Haversine formula for distance calculation
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Earth radius in meters
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  }

  async geocodeDestination(location) {
    try {
      const results = await Location.geocodeAsync(location);
      if (results.length === 0) {
        throw new Error('Location not found');
      }

      return {
        name: location,
        latitude: results[0].latitude,
        longitude: results[0].longitude,
      };
    } catch (error) {
      console.error('Geocode error:', error);
      throw error;
    }
  }

  async startTracking(callback) {
    try {
      const hasPermission = await this.requestForegroundPermission();
      if (!hasPermission) {
        throw new Error('Location permission denied');
      }

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: LOCATION_UPDATE_INTERVAL,
          distanceInterval: DISTANCE_INTERVAL,
        },
        (location) => {
          callback({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy,
            timestamp: location.timestamp,
          });
        }
      );

      return subscription;
    } catch (error) {
      console.error('Start tracking error:', error);
      throw error;
    }
  }

  stopTracking(subscription) {
    if (subscription) {
      subscription.remove();
    }
  }

  isWithinProximity(userLat, userLon, destLat, destLon) {
    const distance = this.calculateDistance(userLat, userLon, destLat, destLon);
    return distance <= PROXIMITY_RADIUS;
  }

  formatDistance(meters) {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  }

  estimateTime(meters, speedMps = 12) {
    const seconds = Math.round(meters / speedMps);
    const minutes = Math.ceil(seconds / 60);
    return `${minutes} min${minutes > 1 ? 's' : ''}`;
  }
}

export default new LocationService();