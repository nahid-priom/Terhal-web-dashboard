// lib/axiosInstance.js
import axios from 'axios';

import { AppConfig } from '@/utils/AppConfig';

const axiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config: any) => {
  const accessToken = localStorage.getItem('accessToken');
  // const refreshToken = localStorage.getItem("refreshToken");

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
    // config.headers["refresh-token"] = refreshToken;
  }
  return config;
});

export const publicAxiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
