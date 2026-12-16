import axios, { InternalAxiosRequestConfig } from 'axios';

/**
 * En Vercel define la variable de entorno:
 *   VITE_API_URL=https://tu-backend.com
 * En local usa http://localhost:3000 por defecto.
 */
const baseURL =
  (import.meta as any).env?.VITE_API_URL ||
  (import.meta as any).env?.VUE_APP_API_URL ||
  'http://localhost:3000';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
