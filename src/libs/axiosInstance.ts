import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosRequestHeaders,
  AxiosResponse,
} from 'axios';

import { AppConfig } from '@/utils/AppConfig';
import { isTokenExpired } from '@/utils/jwtUtils';

/**
 * Shape of refresh API response
 */
interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

/**
 * Push request to queue during refresh
 */
const queueRequest = (callback: (token: string | null) => void) => {
  refreshQueue.push(callback);
};

/**
 * Resolve queued requests after refresh
 */
const resolveQueue = (token: string | null) => {
  refreshQueue.forEach((cb) => cb(token));
  refreshQueue = [];
};

/**
 * ✅ NGROK BASE URL
 * Example: https://abcd-12-34-56-78.ngrok-free.app
 */
const NGROK_BASE_URL = AppConfig.baseURL;

/**
 * Common headers (required for ngrok)
 */
const COMMON_HEADERS: any = {
  'Content-Type': 'application/json',
  'ngrok-skip-browser-warning': 'true',
  Accept: 'application/json',
};

/**
 * Create AUTH instance
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: NGROK_BASE_URL,
  timeout: AppConfig.requestTimeOut,
  headers: COMMON_HEADERS,
});

/**
 * REQUEST INTERCEPTOR
 */
axiosInstance.interceptors.request.use(
  async (config) => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (!config.headers) {
      config.headers = {} as AxiosRequestHeaders;
    }

    // Always apply ngrok headers
    Object.assign(config.headers, COMMON_HEADERS);

    if (!accessToken) return config;

    // Access token expired → refresh
    if (isTokenExpired(accessToken)) {
      if (!refreshToken) {
        resolveQueue(null);
        return config;
      }

      if (!isRefreshing) {
        isRefreshing = true;

        try {
          const response = await axios.post<RefreshResponse>(
            `${NGROK_BASE_URL}/auth/refresh`,
            { refreshToken },
            { headers: COMMON_HEADERS }
          );

          const newAccessToken = response.data.accessToken;
          const newRefreshToken = response.data.refreshToken || refreshToken;

          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          resolveQueue(newAccessToken);
        } catch {
          resolveQueue(null);
        } finally {
          isRefreshing = false;
        }
      }

      return new Promise((resolve) => {
        queueRequest((newToken) => {
          if (newToken) {
            config.headers!.Authorization = `Bearer ${newToken}`;
          }
          resolve(config);
        });
      });
    }

    // Token valid
    config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * RESPONSE INTERCEPTOR
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & {
      _retry?: boolean;
    };

    const refreshToken = localStorage.getItem('refreshToken');

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (!refreshToken) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          queueRequest((newToken) => {
            if (newToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            resolve(axiosInstance(originalRequest));
          });
        });
      }

      isRefreshing = true;

      try {
        const response = await axios.post<RefreshResponse>(
          `${NGROK_BASE_URL}/auth/refresh`,
          { refreshToken },
          { headers: COMMON_HEADERS }
        );

        const newAccessToken = response.data.accessToken;
        const newRefreshToken = response.data.refreshToken || refreshToken;

        localStorage.setItem('accessToken', newAccessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        resolveQueue(newAccessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        return axiosInstance(originalRequest);
      } catch (err) {
        resolveQueue(null);
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * ✅ Public (non-auth) instance
 */
export const publicAxiosInstance: AxiosInstance = axios.create({
  baseURL: NGROK_BASE_URL,
  timeout: AppConfig.requestTimeOut,
  headers: COMMON_HEADERS,
});

export default axiosInstance;
