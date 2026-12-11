import { createSlice, createSelector } from '@reduxjs/toolkit';

const CART_STORAGE_KEY = 'fullstack_platform_guest_cart_v1';

const loadCartFromStorage = () => {
  try {
    const serialized = localStorage.getItem(CART_STORAGE_KEY);
    if (!serialized) return [];
    const parsed = JSON.parse(serialized);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const initialState = {
  items: loadCartFromStorage(),
  isDrawerOpen: false,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;
      const productId = product.id || product._id;
      const existingItem = state.items.find((item) => item.id === productId);

      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          existingItem.quantity += 1;
        }
      } else if (product.stock > 0) {
        state.items.push({
          id: productId,
          name: product.name,
          price: product.price,
          category: product.category,
          stock: product.stock,
          quantity: 1,
        });
      }
      state.isDrawerOpen = true;
    },

    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find((entry) => entry.id === id);
      if (!item) return;

      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.id !== id);
      } else {
        item.quantity = Math.min(quantity, item.stock);
      }
    },

    removeFromCart: (state, action) => {
      const id = action.payload;
      state.items = state.items.filter((item) => item.id !== id);
    },

    clearCart: (state) => {
      state.items = [];
    },

    openCartDrawer: (state) => {
      state.isDrawerOpen = true;
    },

    closeCartDrawer: (state) => {
      state.isDrawerOpen = false;
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  openCartDrawer,
  closeCartDrawer,
} = cartSlice.actions;

// Base Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectIsCartDrawerOpen = (state) => state.cart.isDrawerOpen;

// Memoized Selectors with Integer-Cent Precision Math
export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0)
);

export const selectCartTotals = createSelector([selectCartItems], (items) => {
  const subtotalCents = items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0
  );
  const taxRate = 0.08; // 8% estimated tax
  const taxCents = Math.round(subtotalCents * taxRate);
  const shippingCents = subtotalCents === 0 || subtotalCents >= 15000 ? 0 : 1200; // Free shipping >= $150
  const totalCents = subtotalCents + taxCents + shippingCents;

  return {
    subtotal: (subtotalCents / 100).toFixed(2),
    tax: (taxCents / 100).toFixed(2),
    shipping: (shippingCents / 100).toFixed(2),
    total: (totalCents / 100).toFixed(2),
    freeShippingRemaining: Math.max(0, (15000 - subtotalCents) / 100).toFixed(2),
  };
});

export const persistCartToStorage = (items) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / private mode errors
  }
};

export default cartSlice.reducer;
