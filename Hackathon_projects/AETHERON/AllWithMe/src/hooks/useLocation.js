import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import locationService from '../services/locationService';
import {
  updateLocation,
  updateDistance,
  setDestinationReached,
} from '../redux/slices/locationSlice';

export const useLocation = (destinationName) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const subscriptionRef = useRef(null);
  const destinationRef = useRef(null);
  const dispatch = useDispatch();

  const startTracking = async () => {
    try {
      setLoading(true);
      setError(null);

      // Geocode destination
      const geocoded = await locationService.geocodeDestination(destinationName);
      destinationRef.current = geocoded;

      // Start location tracking
      subscriptionRef.current = await locationService.startTracking((location) => {
        dispatch(updateLocation(location));

        // Calculate distance
        const distance = locationService.calculateDistance(
          location.latitude,
          location.longitude,
          geocoded.latitude,
          geocoded.longitude
        );

        dispatch(updateDistance(distance));

        // Check proximity
        if (
          locationService.isWithinProximity(
            location.latitude,
            location.longitude,
            geocoded.latitude,
            geocoded.longitude
          )
        ) {
          dispatch(setDestinationReached(true));
        }
      });
    } catch (err) {
      setError(err.message);
      console.error('Tracking error:', err);
    } finally {
      setLoading(false);
    }
  };

  const stopTracking = () => {
    if (subscriptionRef.current) {
      locationService.stopTracking(subscriptionRef.current);
      subscriptionRef.current = null;
    }
  };

  useEffect(() => {
    return stopTracking;
  }, []);

  return { loading, error, startTracking, stopTracking };
};

export default useLocation;