import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchMe, finishInit } from './features/auth/authSlice.js';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    // restore the session from the stored token
    if (localStorage.getItem('token')) dispatch(fetchMe());
    else dispatch(finishInit());
  }, [dispatch]);
  return <AppRoutes />;
}
