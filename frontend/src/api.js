import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({ baseURL: `${API_BASE}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dd_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('dd_token')) {
      localStorage.removeItem('dd_token');
    }
    return Promise.reject(err);
  },
);

export const errMsg = (err) => err?.response?.data?.message || err?.message || 'Something went wrong';

// Link that records the click on our server and redirects to the Daraz affiliate URL
export const buyNowUrl = (productId) => `${API_BASE}/api/products/${productId}/go`;

export default api;
