import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { TIngredient } from '../../utils/types';
import { getIngredientsApi } from '../../utils/burger-api';

export const getIngredients = createAsyncThunk(
  'ingredients/getAll',
  getIngredientsApi
);

type TIngredientsState = {
  ingredients: TIngredient[];
  buns: TIngredient[];
  mains: TIngredient[];
  sauces: TIngredient[];
  loading: boolean;
  error: string | null;
};

export const initialState: TIngredientsState = {
  ingredients: [],
  buns: [],
  mains: [],
  sauces: [],
  loading: true,
  error: null
};

type Kind = 'bun' | 'main' | 'sauce';

const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  selectors: {
    getIngredientsSelector: (state) => state
  },
  extraReducers: (builder) => {
    builder
      .addCase(getIngredients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getIngredients.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.error?.message ?? 'Не удалось загрузить ингредиенты';
      })
      .addCase(getIngredients.fulfilled, (state, action) => {
        const ingredients = action.payload;
        state.loading = false;
        state.ingredients = ingredients;
        state.buns = [];
        state.mains = [];
        state.sauces = [];
        for (const item of ingredients) {
          const kind = item.type as Kind;
          switch (kind) {
            case 'bun':
              state.buns.push(item);
              break;
            case 'main':
              state.mains.push(item);
              break;
            case 'sauce':
              state.sauces.push(item);
              break;
          }
        }
      });
  }
});

export const ingredientsReducer = ingredientsSlice.reducer;
export const { getIngredientsSelector } = ingredientsSlice.selectors;
