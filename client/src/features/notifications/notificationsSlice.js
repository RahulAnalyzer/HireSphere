import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../api/axios.js';

export const fetchNotifications = createAsyncThunk('notifications/fetch', async () => {
  const { data } = await api.get('/notifications', { params: { limit: 30 } });
  return { items: data.data, unread: data.meta.unread };
});
export const markRead = createAsyncThunk('notifications/read', async (id) => {
  await api.patch(`/notifications/${id}/read`);
  return id;
});
export const markAllRead = createAsyncThunk('notifications/readAll', async () => {
  await api.patch('/notifications/read-all');
});

const slice = createSlice({
  name: 'notifications',
  initialState: { items: [], unread: 0 },
  reducers: {
    clearNotifications: () => ({ items: [], unread: 0 }),
    // used by the Socket.IO listener: add the new item at the top without refetching
    pushNotification(s, { payload }) {
      if (s.items.some((i) => i._id === payload._id)) return;
      s.items.unshift(payload);
      if (!payload.isRead) s.unread += 1;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.fulfilled, (s, { payload }) => { s.items = payload.items; s.unread = payload.unread; });
    b.addCase(markRead.fulfilled, (s, { payload }) => {
      const n = s.items.find((i) => i._id === payload);
      if (n && !n.isRead) { n.isRead = true; s.unread = Math.max(0, s.unread - 1); }
    });
    b.addCase(markAllRead.fulfilled, (s) => { s.items.forEach((i) => { i.isRead = true; }); s.unread = 0; });
  },
});

export const { clearNotifications, pushNotification } = slice.actions;
export default slice.reducer;
