import axios from "axios";

// Determine the API base URL depending on environment

export const API_BASE_URL = "http://localhost:8000/api/";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

// Attach Sanctum Bearer token if present in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("hype_auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Clear active sessions automatically if unauthorized (401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("hype_auth_token");
      localStorage.removeItem("hype_active_user");
      // Dispatch custom event to let App.tsx know the session is invalid
      window.dispatchEvent(new Event("hype_unauthorized"));
    }
    return Promise.reject(error);
  },
);
