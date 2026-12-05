import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  trips: [],
  currentTrip: {
    id: null,
    startTime: null,
    destination: null,
    images: [],
    status: 'idle', // idle, in-progress, completed
  },
};

const tripSlice = createSlice({
  name: 'trip',
  initialState,
  reducers: {
    startTrip: (state, action) => {
      const tripId = `trip_${Date.now()}`;
      state.currentTrip = {
        id: tripId,
        startTime: new Date().toISOString(),
        destination: action.payload.destination,
        images: [],
        status: 'in-progress',
      };
      state.trips.push({ ...state.currentTrip });
    },
    addImageToTrip: (state, action) => {
      if (state.currentTrip.id) {
        state.currentTrip.images.push(action.payload);
      }
    },
    removeImageFromTrip: (state, action) => {
      if (state.currentTrip.id) {
        state.currentTrip.images = state.currentTrip.images.filter(
          img => img.filename !== action.payload
        );
      }
    },
    endTrip: (state) => {
      if (state.currentTrip.id) {
        state.currentTrip.status = 'completed';
        state.currentTrip.endTime = new Date().toISOString();
      }
    },
    clearCurrentTrip: (state) => {
      state.currentTrip = {
        id: null,
        startTime: null,
        destination: null,
        images: [],
        status: 'idle',
      };
    },
  },
});

export const { startTrip, addImageToTrip, removeImageFromTrip, endTrip, clearCurrentTrip } =
  tripSlice.actions;
export default tripSlice.reducer;