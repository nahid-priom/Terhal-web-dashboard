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
 * Create instance
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * REQUEST INTERCEPTOR
 */
axiosInstance.interceptors.request.use(
  async (config) => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (!config.headers) config.headers = {} as AxiosRequestHeaders;

    // If no access token, continue without adding auth
    if (!accessToken) return config;

    // If access token expired → refresh it (silently)
    if (isTokenExpired(accessToken)) {
      if (!refreshToken) {
        // No refresh token: user must login manually
        resolveQueue(null);
        return config;
      }

      // If no active refresh in progress → start one
      if (!isRefreshing) {
        isRefreshing = true;

        try {
          const response = await axios.post<RefreshResponse>(
            `${AppConfig.baseURL}/auth/refresh`,
            { refreshToken }
          );

          const newAccessToken = response.data.accessToken;
          const newRefreshToken = response.data.refreshToken || refreshToken;

          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          resolveQueue(newAccessToken);
        } catch (error) {
          // Refresh token expired → do not logout automatically
          resolveQueue(null);
        } finally {
          isRefreshing = false;
        }
      }

      // Queue current request until refresh completes
      return new Promise((resolve) => {
        queueRequest((newToken) => {
          if (newToken && config.headers) {
            config.headers.Authorization = `Bearer ${newToken}`;
          }
          resolve(config);
        });
      });
    }

    // Access token valid → attach normally
    config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * RESPONSE INTERCEPTOR
 * If backend returns 401 BUT refresh token is valid,
 * we retry the request automatically.
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };
    const refreshToken = localStorage.getItem('refreshToken');

    // If 401 and request not retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (!refreshToken) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      // If already refreshing, wait for refresh to complete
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

      // Start refresh
      isRefreshing = true;

      try {
        const response = await axios.post<RefreshResponse>(
          `${AppConfig.baseURL}/auth/refresh`,
          { refreshToken }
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
 * Public (non-auth) instance
 */
export const publicAxiosInstance: AxiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
