import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getFeedsApi, getOrderByNumberApi } from '../../utils/burger-api';
import { TOrder, TOrdersData } from '../../utils/types';

type FeedState = {
  orders: TOrder[];
  total: number;
  totalToday: number;
  currentOrder: TOrder | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: string;
};

const initialState: FeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  currentOrder: null,
  status: 'idle'
};

export const fetchFeed = createAsyncThunk('feed/fetch', async () => {
  const res: TOrdersData = await getFeedsApi();
  return res;
});

export const fetchOrderByNumber = createAsyncThunk(
  'feed/fetchByNumber',
  async (num: number) => {
    const res = await getOrderByNumberApi(num);
    return res.orders[0];
  }
);

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    setCurrentOrder(state, { payload }: { payload: TOrder | null }) {
      state.currentOrder = payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        state.currentOrder = action.payload || null;
      });
  }
});

export const { setCurrentOrder } = feedSlice.actions;
export default feedSlice.reducer;
