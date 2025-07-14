// lib/axiosInstance.js
import axios from 'axios';

import { AppConfig } from '@/utils/AppConfig';
import { isTokenExpired } from '@/utils/jwtUtils';
import { handleExpiredToken } from '@/utils/authUtils';

const axiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config: any) => {
    const accessToken = localStorage.getItem('accessToken');
    
    if (accessToken) {
      // Check if token is expired before sending request
      if (isTokenExpired(accessToken)) {
        console.warn('Access token has expired. Redirecting to login...');
        handleExpiredToken();
        
        // Return a rejected promise to prevent the request from being sent
        return Promise.reject(new Error('Token expired'));
      }
      
      // Token is valid, add to headers
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Optional: Add response interceptor to handle 401 responses as backup
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('Received 401 response. Token may be expired or invalid.');
      handleExpiredToken();
    }
    return Promise.reject(error);
  }
);

export const publicAxiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
