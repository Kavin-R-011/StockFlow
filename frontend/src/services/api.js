import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(undefined, async (error) => {
  const { response, config } = error;
  const isLogin = config.url === '/auth/login';
  const isMe = config.url === '/auth/me';
  if (!isLogin && (response?.status === 401 || (isMe && response?.status === 403))) {
    window.dispatchEvent(new Event('auth:logout'));
  } else if (!isLogin && response?.status === 403) {
    await api.get('/auth/me').catch(() => {}); // logs out if the account was deactivated
  }
  return Promise.reject(error);
});

export const errorMessage = (e) => e.response?.data?.message || 'Could not reach the server. Try again.';
export default api;
