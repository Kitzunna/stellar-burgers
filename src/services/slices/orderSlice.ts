import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { orderBurgerApi } from '../../utils/burger-api';
import { TOrder } from '../../utils/types';

type OrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  error?: string;
};

const initialState: OrderState = {
  orderRequest: false,
  orderModalData: null
};

export const placeOrder = createAsyncThunk<TOrder, string[]>(
  'order/place',
  async (ids) => {
    const res = await orderBurgerApi(ids);
    return res.order;
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrder(state) {
      state.orderModalData = null;
      state.error = undefined;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.orderRequest = true;
        state.error = undefined;
      })
      .addCase(placeOrder.fulfilled, (state, action: PayloadAction<TOrder>) => {
        state.orderRequest = false;
        state.orderModalData = action.payload;
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.orderRequest = false;
        state.error = action.error.message;
      });
  }
});

export const { clearOrder } = orderSlice.actions;
export default orderSlice.reducer;
