
import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

const normalizedURL = BASE_URL.replace(/\/+$/, '');

const API_URL = normalizedURL.endsWith('/api')
  ? normalizedURL
  : `${normalizedURL}/api`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('quizify_token') ||
      sessionStorage.getItem('quizify_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.message === 'Network Error'
        ? 'Cannot reach the Quizify server. Ensure the backend is running.'
        : 'Something went wrong. Please try again.');

    error.friendlyMessage = message;
    return Promise.reject(error);
  }
);

export default api;
