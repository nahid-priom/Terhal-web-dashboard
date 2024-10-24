// lib/axiosInstance.js
import { AppConfig } from '@/utils/config';
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: AppConfig.baseURL, // Use environment variables
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optionally, you can also intercept requests/responses
axiosInstance.interceptors.request.use((config:any) => {
  // Add auth token, for example
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default axiosInstance;
