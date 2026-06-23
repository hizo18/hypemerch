import axios from 'axios';

// Determine the API base URL depending on environment
const isLocalhost =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

export const API_BASE_URL = isLocalhost
  ? 'http://127.0.0.1:8000/api'
  : 'https://hypemerch-backend.infinityfree.io/'; // Ganti dengan URL Render atau InfinityFree Anda!

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Attach Sanctum Bearer token if present in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hype_auth_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Clear active sessions automatically if unauthorized (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('hype_auth_token');
      localStorage.removeItem('hype_active_user');
      // Dispatch custom event to let App.tsx know the session is invalid
      window.dispatchEvent(new Event('hype_unauthorized'));
    }
    return Promise.reject(error);
  }
);
