import { configureStore } from '@reduxjs/toolkit';
import { apiSlice } from '../services/apiSlice';
import { authReducer } from '../features/auth';

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
  devTools: import.meta.env.DEV,
});
