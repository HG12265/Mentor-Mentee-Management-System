import axios from 'axios';
import { STORAGE_KEYS } from '../constants';

const getApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/mentor')) {
    return '/mentor';
  }
  return '';
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Uniform error handling & 401 redirect
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response && error.response.status === 401 && !isLoginRequest) {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER_INFO);
      const isMentorPath = window.location.pathname.startsWith('/mentor');
      const loginPath = isMentorPath ? '/mentor/login' : '/login';
      if (!window.location.pathname.endsWith('/login')) {
        window.location.href = loginPath;
      }
    }
    const errorMessage = error.response?.data?.message || error.message || 'An unexpected error occurred';
    const customError = new Error(errorMessage);
    customError.status = error.response?.status;
    customError.errors = error.response?.data?.errors || [];
    return Promise.reject(customError);
  }
);

export default api;
