import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { partsAPI } from '../../services/api';

export const loadParts = createAsyncThunk('parts/loadParts', async () => await partsAPI.fetchParts());
export const createPart = createAsyncThunk('parts/createPart', async (data) => await partsAPI.addPart(data));
export const editPart = createAsyncThunk('parts/editPart', async (data) => await partsAPI.updatePart(data));
export const removePart = createAsyncThunk('parts/removePart', async (id) => await partsAPI.deletePart(id));
export const checkoutParts = createAsyncThunk('parts/checkoutParts', async (cartItems) => await partsAPI.checkoutOrder(cartItems));

const partsSlice = createSlice({
  name: 'parts',
  initialState: { items: [], loading: false, actionLoading: false, error: null },
  extraReducers: (builder) => {
    builder
      .addCase(loadParts.pending, (state) => { state.loading = true; })
      .addCase(loadParts.fulfilled, (state, action) => { state.loading = false; state.items = action.payload; })
      .addCase(loadParts.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })

      .addCase(createPart.pending, (state) => { state.actionLoading = true; })
      .addCase(createPart.fulfilled, (state, action) => { state.actionLoading = false; state.items.push(action.payload); })
      .addCase(createPart.rejected, (state, action) => { state.actionLoading = false; state.error = action.error.message; })

      .addCase(editPart.pending, (state) => { state.actionLoading = true; })
      .addCase(editPart.fulfilled, (state, action) => {
        state.actionLoading = false;
        const index = state.items.findIndex(i => i.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(editPart.rejected, (state, action) => { state.actionLoading = false; state.error = action.error.message; })

      .addCase(removePart.pending, (state) => { state.actionLoading = true; })
      .addCase(removePart.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.items = state.items.filter(i => i.id !== action.payload);
      })
      .addCase(removePart.rejected, (state, action) => { state.actionLoading = false; state.error = action.error.message; })

      .addCase(checkoutParts.pending, (state) => { state.actionLoading = true; })
      .addCase(checkoutParts.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.items = action.payload;
      })
      .addCase(checkoutParts.rejected, (state, action) => { state.actionLoading = false; state.error = action.error.message; });
  }
});

export default partsSlice.reducer;
