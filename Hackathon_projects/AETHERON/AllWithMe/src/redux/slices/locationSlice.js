import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentLocation: null,
  destinationReached: false,
  distance: null,
  tracking: false,
  error: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    updateLocation: (state, action) => {
      state.currentLocation = action.payload;
      state.error = null;
    },
    updateDistance: (state, action) => {
      state.distance = action.payload;
    },
    setDestinationReached: (state, action) => {
      state.destinationReached = action.payload;
    },
    setLocationError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { updateLocation, updateDistance, setDestinationReached, setLocationError } =
  locationSlice.actions;
export default locationSlice.reducer;