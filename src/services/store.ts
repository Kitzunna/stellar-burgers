import { configureStore, combineReducers } from '@reduxjs/toolkit';

import ingredients from './slices/ingredientsSlice';
import burgerConstructor from './slices/constructorSlice';
import order from './slices/orderSlice';
import auth from './slices/authSlice';
import feed from './slices/feedSlice';
import profileOrders from './slices/profileOrdersSlice';

import {
  TypedUseSelectorHook,
  useDispatch as dispatchHook,
  useSelector as selectorHook
} from 'react-redux';

const rootReducer = combineReducers({
  ingredients,
  burgerConstructor,
  order,
  auth,
  feed,
  profileOrders
});

const store = configureStore({
  reducer: rootReducer,
  devTools: process.env.NODE_ENV !== 'production'
});

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

export const useDispatch: () => AppDispatch = () => dispatchHook();
export const useSelector: TypedUseSelectorHook<RootState> = selectorHook;

export default store;
