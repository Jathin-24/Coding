/**
 * Utility functions for location based calculations
 */

export interface Coords {
    latitude: number;
    longitude: number;
}

/**
 * Calculate distance between two points in meters using Haversine formula
 */
export const calculateDistance = (p1: Coords, p2: Coords): number => {
    const R = 6371e3; // Earth's radius in meters
    const lat1 = (p1.latitude * Math.PI) / 180;
    const lat2 = (p2.latitude * Math.PI) / 180;
    const dLat = ((p2.latitude - p1.latitude) * Math.PI) / 180;
    const dLon = ((p2.longitude - p1.longitude) * Math.PI) / 180;

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
};

/**
 * Check if user is within alert radius (default 500m)
 */
export const isNearlyAtDestination = (current: Coords, target: Coords, radiusMeters = 500): boolean => {
    const distance = calculateDistance(current, target);
    return distance <= radiusMeters;
};
