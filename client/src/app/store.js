import { configureStore } from '@reduxjs/toolkit';
import { apiSlice } from '../services/apiSlice';
import { authReducer } from '../features/auth';
import { cartReducer, persistCartToStorage } from '../features/cart';

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,
    cart: cartReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
  devTools: import.meta.env.DEV,
});

// Central listener syncing guest cart state to localStorage on change
let previousCartItems = store.getState().cart.items;
store.subscribe(() => {
  const currentCartItems = store.getState().cart.items;
  if (currentCartItems !== previousCartItems) {
    previousCartItems = currentCartItems;
    persistCartToStorage(currentCartItems);
  }
});
