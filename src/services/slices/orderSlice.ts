import { orderBurgerApi, getOrderByNumberApi, getOrdersApi, getFeedsApi } from '@api';
import { createSlice, createAsyncThunk, type SerializedError } from '@reduxjs/toolkit';

import { logoutUser } from './userSlice';

import type { TOrder, TFeedState } from '@utils-types';

type TOrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  orderData: TOrder | null;
  orders: TOrder[];
  isOrdersLoading: boolean;
  error: SerializedError | null;
  feed: TFeedState;
};

const initialState: TOrderState = {
  orderRequest: false,
  orderModalData: null,
  orderData: null,
  orders: [],
  isOrdersLoading: false,
  error: null,

  // Общая лента заказов
  feed: {
    orders: [],
    total: 0,
    totalToday: 0,
    isLoading: false,
    error: null,
  },
};

// Создание заказа
export const createOrder = createAsyncThunk('order/createOrder', orderBurgerApi);

// Получение заказа по номеру
export const getOrderByNumber = createAsyncThunk(
  'order/getOrderByNumber',
  getOrderByNumberApi
);

// Получение истории заказов пользователя
export const getOrders = createAsyncThunk('order/getOrders', getOrdersApi);

// Получение общей ленты заказов
export const getFeeds = createAsyncThunk('order/getFeeds', getFeedsApi);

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
    selectFeed: (state) => state.feed,
  },

  extraReducers: (builder) => {
    builder

      // Создание заказа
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

      // Получение общей ленты заказов
      .addCase(getFeeds.pending, (state) => {
        state.feed.isLoading = true;
        state.feed.error = null;
      })
      .addCase(getFeeds.fulfilled, (state, action) => {
        state.feed.orders = action.payload.orders;
        state.feed.total = action.payload.total;
        state.feed.totalToday = action.payload.totalToday;
        state.feed.isLoading = false;
      })
      .addCase(getFeeds.rejected, (state, action) => {
        state.feed.isLoading = false;
        state.feed.error = action.error.message ?? 'Не удалось загрузить ленту заказов';
      })

      // Очистка заказов при выходе из аккаунта
      .addCase(logoutUser.fulfilled, (state) => ({
        ...initialState,
        feed: state.feed,
      }));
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
  selectFeed,
} = orderSlice.selectors;

export const orderReducer = orderSlice.reducer;
