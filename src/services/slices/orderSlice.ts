import { orderBurgerApi, getOrderByNumberApi, getOrdersApi } from '@api';
import { createSlice, createAsyncThunk, type SerializedError } from '@reduxjs/toolkit';

import { logoutUser } from './userSlice';

import type { TOrder } from '@utils-types';

type TOrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  orderData: TOrder | null;
  orders: TOrder[];
  isOrdersLoading: boolean;
  error: SerializedError | null;
};

const initialState: TOrderState = {
  orderRequest: false,
  orderModalData: null,
  orderData: null,
  orders: [],
  isOrdersLoading: false,
  error: null,
};

export const createOrder = createAsyncThunk('order/createOrder', orderBurgerApi);

export const getOrderByNumber = createAsyncThunk(
  'order/getOrderByNumber',
  getOrderByNumberApi
);

export const getOrders = createAsyncThunk('order/getOrders', getOrdersApi);

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrder: (state) => {
      state.orderModalData = null;
      state.error = null;
    },
  },
  selectors: {
    selectOrderRequest: (state) => state.orderRequest,
    selectOrderModalData: (state) => state.orderModalData,
    selectOrderData: (state) => state.orderData,
    selectOrderError: (state) => state.error,
    selectOrders: (state) => state.orders,
    selectOrdersLoading: (state) => state.isOrdersLoading,
  },
  extraReducers: (builder) => {
    builder
      // Оформление заказа
      .addCase(createOrder.pending, (state) => {
        state.orderRequest = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orderRequest = false;
        state.orderModalData = action.payload.order;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.orderRequest = false;
        state.error = action.error;
      })
      // Получение заказа по номеру
      .addCase(getOrderByNumber.pending, (state) => {
        state.orderData = null;
        state.error = null;
      })
      .addCase(getOrderByNumber.fulfilled, (state, action) => {
        state.orderData = action.payload.orders[0] ?? null;
      })
      .addCase(getOrderByNumber.rejected, (state, action) => {
        state.orderData = null;
        state.error = action.error;
      })
      // Получение истории заказов пользователя
      .addCase(getOrders.pending, (state) => {
        state.isOrdersLoading = true;
        state.orders = [];
        state.error = null;
      })
      .addCase(getOrders.fulfilled, (state, action) => {
        state.orders = action.payload;
        state.isOrdersLoading = false;
      })
      .addCase(getOrders.rejected, (state, action) => {
        state.isOrdersLoading = false;
        state.error = action.error;
      })
      .addCase(logoutUser.fulfilled, () => initialState);
  },
});

export const { clearOrder } = orderSlice.actions;

export const {
  selectOrderRequest,
  selectOrderModalData,
  selectOrderData,
  selectOrderError,
  selectOrders,
  selectOrdersLoading,
} = orderSlice.selectors;

export const orderReducer = orderSlice.reducer;
