// lib/axiosInstance.js
import axios from 'axios';

import { AppConfig } from '@/utils/AppConfig';
import { handleExpiredToken } from '@/utils/authUtils';
import { isTokenExpired } from '@/utils/jwtUtils';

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
        // Check if this is a login request - don't redirect on login attempts
        const isLoginRequest = config.url?.includes('/auth/login');
        
        if (isLoginRequest) {
          // console.warn('Access token has expired during login attempt. Clearing auth data.');
          // Clear auth data but don't redirect
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('role');
        } else {
          // console.warn('Access token has expired. Redirecting to login...');
          // handleExpiredToken();
          
          // Return a rejected promise to prevent the request from being sent
          return Promise.reject(new Error('Token expired'));
        }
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
      // Check if this is a login request - don't redirect on login errors
      const isLoginRequest = error.config?.url?.includes('/auth/login');
      
      if (isLoginRequest) {
        console.warn('Login failed with 401. Not redirecting.');
        // Don't redirect on login errors, just let the error bubble up
      } else {
        console.warn('Received 401 response. Token may be expired or invalid.');
        // handleExpiredToken();
      }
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
