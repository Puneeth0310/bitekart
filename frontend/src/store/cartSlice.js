import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  restaurantId: null,
  restaurantName: null,
  items: [], // array of { id, name, price, quantity }
  totalQuantity: 0,
  totalPrice: 0.0,
};

const updateTotals = (state) => {
  state.totalQuantity = state.items.reduce((sum, item) => sum + item.quantity, 0);
  state.totalPrice = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0.0);
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCart: (state, action) => {
      const { items, restaurantId, restaurantName } = action.payload || {};
      state.items = items || [];
      state.restaurantId = restaurantId || null;
      state.restaurantName = restaurantName || null;
      updateTotals(state);
    },
    addToCart: (state, action) => {
      const { item, restaurantId, restaurantName } = action.payload;
      if (state.restaurantId && state.restaurantId !== restaurantId) {
        state.items = [];
      }
      state.restaurantId = restaurantId;
      state.restaurantName = restaurantName;

      const existingItem = state.items.find((i) => i.id === item.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
        });
      }
      updateTotals(state);
    },
    updateQuantity: (state, action) => {
      const { itemId, quantity } = action.payload;
      const item = state.items.find((i) => i.id === itemId);
      if (item) {
        item.quantity = quantity;
        if (item.quantity <= 0) {
          state.items = state.items.filter((i) => i.id !== itemId);
        }
      }
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = null;
      }
      updateTotals(state);
    },
    removeFromCart: (state, action) => {
      const itemId = action.payload;
      state.items = state.items.filter((i) => i.id !== itemId);
      if (state.items.length === 0) {
        state.restaurantId = null;
        state.restaurantName = null;
      }
      updateTotals(state);
    },
    clearCart: (state) => {
      state.restaurantId = null;
      state.restaurantName = null;
      state.items = [];
      state.totalQuantity = 0;
      state.totalPrice = 0.0;
    },
  },
});

export const { setCart, addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
