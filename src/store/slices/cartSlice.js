import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [], // [{ id, name, article, price, maxQuantity, cartQty }]
    isOpen: false
  },
  reducers: {
    toggleCart: (state, action) => {
      state.isOpen = action.payload !== undefined ? action.payload : !state.isOpen;
    },
    addToCart: (state, action) => {
      const part = action.payload;
      if (part.quantity <= 0) return;

      const existing = state.items.find((i) => i.id === part.id);
      if (existing) {
        if (existing.cartQty < part.quantity) {
          existing.cartQty += 1;
        }
        existing.maxQuantity = part.quantity;
      } else {
        state.items.push({
          id: part.id,
          name: part.name,
          article: part.article,
          price: part.price,
          maxQuantity: part.quantity,
          cartQty: 1
        });
      }
    },
    updateCartQty: (state, action) => {
      const { id, qty } = action.payload;
      const item = state.items.find((i) => i.id === id);
      if (!item) return;

      if (qty <= 0) {
        state.items = state.items.filter((i) => i.id !== id);
      } else {
        item.cartQty = Math.min(qty, item.maxQuantity);
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    clearCart: (state) => {
      state.items = [];
    }
  }
});

export const { toggleCart, addToCart, updateCartQty, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
