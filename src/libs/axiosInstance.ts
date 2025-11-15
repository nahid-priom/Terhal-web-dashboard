import axios, {
  AxiosError,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from 'axios';

import { AppConfig } from '@/utils/AppConfig';
import { handleExpiredToken } from '@/utils/authUtils';
import { isTokenExpired } from '@/utils/jwtUtils';

// ============================================================================
// TYPES
// ============================================================================
type RefreshSubscriber = (token: string) => void;

interface RetryAxiosRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

// ============================================================================
// GLOBAL STATE
// ============================================================================
let isRefreshing = false;
let refreshSubscribers: RefreshSubscriber[] = [];

const subscribeTokenRefresh = (callback: RefreshSubscriber) => {
  refreshSubscribers.push(callback);
};

const onRefreshed = (newAccessToken: string) => {
  refreshSubscribers.forEach((callback) => callback(newAccessToken));
  refreshSubscribers = [];
};

// ============================================================================
// AXIOS INSTANCE
// ============================================================================
const axiosInstance: AxiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================================
// REQUEST INTERCEPTOR
// ============================================================================
import type { AxiosRequestHeaders, InternalAxiosRequestConfig } from 'axios';

axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    if (!config.headers) {
      config.headers = {} as AxiosRequestHeaders;
    }

    if (accessToken) {
      // لو التوكن منتهي
      if (isTokenExpired(accessToken)) {
        if (!refreshToken) {
          handleExpiredToken();
          return config; // لا ترمي Error حتى لا يكسر الواجهة
        }

        if (!isRefreshing) {
          isRefreshing = true;
          try {
            const response = await axios.post<RefreshResponse>(
              `${AppConfig.baseURL}/auth/refresh`,
              { refreshToken }
            );

            const newAccessToken = response.data?.accessToken;
            const newRefreshToken = response.data?.refreshToken || refreshToken;

            if (newAccessToken) {
              localStorage.setItem('accessToken', newAccessToken);
              localStorage.setItem('refreshToken', newRefreshToken);
              onRefreshed(newAccessToken);
            } else {
              handleExpiredToken();
              return config; // return safe
            }
          } catch (error) {
            handleExpiredToken();
            return config; // منع الكراش
          } finally {
            isRefreshing = false;
          }
        }

        return new Promise((resolve) => {
          subscribeTokenRefresh((newToken) => {
            config.headers!.Authorization = `Bearer ${newToken}`;
            resolve(config);
          });
        });
      }

      // لو التوكن شغال
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error: AxiosError) => Promise.resolve(error) // منع throw
);

// ============================================================================
// RESPONSE INTERCEPTOR (401 fallback)
// ============================================================================
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryAxiosRequestConfig;

    if (error.response?.status === 401 && !originalRequest._retry) {
      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        handleExpiredToken();
        return Promise.resolve({ data: null } as any); // prevent site crash
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((newToken) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            resolve(axiosInstance(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const response = await axios.post<RefreshResponse>(
          `${AppConfig.baseURL}/auth/refresh`,
          { refreshToken }
        );

        const newAccessToken = response.data?.accessToken;
        const newRefreshToken = response.data?.refreshToken || refreshToken;

        if (newAccessToken) {
          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          onRefreshed(newAccessToken);

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          }

          return axiosInstance(originalRequest);
        } else {
          handleExpiredToken();
          return Promise.resolve({ data: null } as any);
        }
      } catch (refreshError) {
        handleExpiredToken();
        return Promise.resolve({ data: null } as any); // prevent site crash 
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.resolve({ data: null } as any); // fallback safe response
  }
);

// ============================================================================
// PUBLIC INSTANCE (NO AUTH)
// ============================================================================
export const publicAxiosInstance: AxiosInstance = axios.create({
  baseURL: AppConfig.baseURL,
  timeout: AppConfig.requestTimeOut,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;
