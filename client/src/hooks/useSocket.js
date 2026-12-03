import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { FILE_URL } from '../api/axios.js';
import { pushNotification } from '../features/notifications/notificationsSlice.js';

// Live notifications. The server pushes a "notification" event whenever something happens to this user
// (status change, interview scheduled, offer issued...). The 60 s polling in DashboardLayout stays as a fallback.
export default function useSocket() {
  const dispatch = useDispatch();
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return undefined;
    const socket = io(FILE_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    socket.on('notification', (n) => {
      dispatch(pushNotification(n));
      toast(n.message, { icon: '🔔' });
    });
    return () => socket.disconnect();
  }, [dispatch]);
}
