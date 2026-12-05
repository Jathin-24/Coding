import { configureStore } from '@reduxjs/toolkit';
import tripReducer from './slices/tripSlice';
import locationReducer from './slices/locationSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    trip: tripReducer,
    location: locationReducer,
    notifications: notificationReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['trip/addImageToTrip'],
        ignoredPaths: ['trip.currentTrip.images'],
      },
    }),
});

export default store;