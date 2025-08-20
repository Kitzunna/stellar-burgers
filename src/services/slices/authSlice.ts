import {
  createAsyncThunk,
  createSlice,
  PayloadAction,
  createAction
} from '@reduxjs/toolkit';
import {
  getUserApi,
  loginUserApi,
  logoutApi,
  registerUserApi,
  updateUserApi
} from '../../utils/burger-api';
import { TUser } from '../../utils/types';

type AuthState = {
  user: TUser | null;
  isAuthChecked: boolean;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error?: string;
};

const initialState: AuthState = {
  user: null,
  isAuthChecked: false,
  status: 'idle'
};

export const fetchUser = createAsyncThunk<TUser>('auth/fetchUser', async () => {
  const res = await getUserApi();
  return res.user;
});

export const login = createAsyncThunk<
  TUser,
  { email: string; password: string }
>('auth/login', async (payload) => {
  const res = await loginUserApi(payload);
  return res.user;
});

export const register = createAsyncThunk<
  TUser,
  { email: string; password: string; name: string }
>('auth/register', async (payload) => {
  const res = await registerUserApi(payload);
  return res.user;
});

export { login as loginUser, register as registerUser };

export const updateUser = createAsyncThunk<
  TUser,
  Partial<TUser & { password: string }>
>('auth/updateUser', async (payload) => {
  const res = await updateUserApi(payload);
  return res.user;
});

export const logout = createAsyncThunk('auth/logout', async () => {
  try {
    await logoutApi();
  } catch {}
});
export const logoutLocal = createAction('auth/logoutLocal');

export const setAuthChecked = (flag: boolean) => ({
  type: 'auth/setAuthChecked',
  payload: flag
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<TUser | null>) {
      state.user = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
        state.isAuthChecked = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logoutLocal, (state) => {
        state.user = null;
        state.isAuthChecked = true;
      })
      .addMatcher(
        (a) => a.type === 'auth/setAuthChecked',
        (state, action: any) => {
          state.isAuthChecked = !!action.payload;
        }
      );
  }
});

export const { setUser } = authSlice.actions;
export default authSlice.reducer;
