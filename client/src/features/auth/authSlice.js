import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { errMsg } from '../../api/axios.js';

const authCall = (type, url) =>
  createAsyncThunk(type, async (body, { rejectWithValue }) => {
    try {
      const { data } = await api.post(url, body);
      localStorage.setItem('token', data.data.token);
      return data.data;
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  });

export const login = authCall('auth/login', '/auth/login');
export const register = authCall('auth/register', '/auth/register');

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data.data;
  } catch (e) {
    localStorage.removeItem('token');
    return rejectWithValue(errMsg(e));
  }
});

const slice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: false, initialized: false },
  reducers: {
    logout(state) {
      localStorage.removeItem('token');
      state.user = null;
    },
    finishInit(state) {
      state.initialized = true;
    },
    setUserName(state, { payload }) {
      if (state.user) state.user.name = payload;
    },
  },
  extraReducers: (b) => {
    for (const t of [login, register]) {
      b.addCase(t.pending, (s) => { s.loading = true; });
      b.addCase(t.fulfilled, (s, { payload }) => { s.loading = false; s.user = payload.user; });
      b.addCase(t.rejected, (s) => { s.loading = false; });
    }
    b.addCase(fetchMe.fulfilled, (s, { payload }) => { s.user = payload; s.initialized = true; });
    b.addCase(fetchMe.rejected, (s) => { s.user = null; s.initialized = true; });
  },
});

export const { logout, finishInit, setUserName } = slice.actions;
export default slice.reducer;
