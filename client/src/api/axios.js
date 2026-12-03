import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');
export const FILE_URL = API_URL.replace(/\/api\/?$/, ''); // uploads are served from the server root

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // expired/invalid token while logged in -> force re-login
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) => {
  const d = e.response?.data;
  if (d?.errors?.length) return d.errors.map((x) => x.msg).join(', ');
  return d?.message || e.message || 'Something went wrong';
};

export const fileLink = (url) => (url ? (url.startsWith('http') ? url : FILE_URL + url) : '');
export default api;
