// Authentication utility functions
import useAuthStore from '@/store/authStore';
import { isTokenExpired, getTokenTimeRemaining, willTokenExpireSoon } from './jwtUtils';
import axiosInstance from '@/libs/axiosInstance';
import Auth from '@/apis/auth';
import { extractData } from './apiUtils';

/**
 * Clear all authentication data from localStorage and auth store
 */
export const clearAuthData = (): void => {
  // Clear tokens from localStorage
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('role');
  
  // Clear auth store
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth-store');
  }
  
  // Reset auth store state
  const authStore = useAuthStore.getState();
  authStore.setUserId(null);
  authStore.setPhoneNumber('');
  authStore.setAgencyBalance('');
  authStore.setUserRole('');

  // Clear lightweight auth cookie used by middleware-based redirects
  try {
    document.cookie = 'authToken=; path=/; max-age=0';
  }
  catch (_) {
    // ignore cookie errors
  }
};

/**
 * Redirect to login page with current locale
 */
export function redirectToLogin(): void {
  if (typeof window === 'undefined') return;
  
  // Get current locale from URL or default to 'en'
  const currentPath = window.location.pathname;
  const localeMatch = currentPath.match(/^\/([a-z]{2})\//);
  const locale = localeMatch ? localeMatch[1] : 'en';
  
  // Use window.location.replace to avoid adding to browser history
  // This prevents back button issues and is more appropriate for auth redirects
  // window.location.reload()
}

/**
 * Handle expired token by clearing auth data and redirecting
 */
export const handleExpiredToken = (): void => {
   try {
      const refreshToken = localStorage.getItem('refreshToken');
        const accessToken = localStorage.getItem('accessToken');
    
        // Don't refresh if no refresh token or if access token is still valid
        if (!refreshToken || (accessToken && !shouldRefreshToken(5))) {
          return;
        }
        console.log('Refreshing access token...');
         const auth = new Auth(axiosInstance);
        // Call the API to refresh the token
        auth.revalidateToken(refreshToken).then(response=>{

          // Extract tokens from the response data
          const { accessToken: newAccessToken, refreshToken: newRefreshToken } = extractData<{
            accessToken: string;
            refreshToken: string;
          }>(response);
    
          // Validate and save the new tokens
          if (newAccessToken && newRefreshToken) {
            localStorage.setItem('accessToken', newAccessToken);
            localStorage.setItem('refreshToken', newRefreshToken);
            console.log('Access token refreshed successfully');
          } else {
            throw new Error('Tokens are missing in the response');
          }
        })
  
      }
      catch (error: any) {
        console.error('Refresh token failed:', error.message);
      }
  console.warn('Token has expired. Clearing authentication data and redirecting to login.');
  
  clearAuthData();
  
  redirectToLogin();
};

/**
 * Handle expired token without redirecting (for login errors)
 */
export const handleExpiredTokenNoRedirect = (): void => {
  console.warn('Token has expired. Clearing authentication data.');
  clearAuthData();
};

/**
 * Check if user is currently authenticated with a valid token
 */
export const isAuthenticated = (): boolean => {
  const accessToken = localStorage.getItem('accessToken');
  
  if (!accessToken) {
    return false;
  }
  
  return !isTokenExpired(accessToken);
};

/**
 * Get current access token if valid, null if expired or missing
 */
export const getValidAccessToken = (): string | null => {
  const accessToken = localStorage.getItem('accessToken');
  
  if (!accessToken || isTokenExpired(accessToken)) {
    return null;
  }
  
  return accessToken;
};

/**
 * Check if token needs refresh (expires within specified minutes)
 */
export const shouldRefreshToken = (minutesBeforeExpiry: number = 5): boolean => {
  const accessToken = localStorage.getItem('accessToken');
  
  if (!accessToken) {
    return false;
  }
  
  return willTokenExpireSoon(accessToken, minutesBeforeExpiry);
};

/**
 * Get token expiration info
 */
export const getTokenInfo = (): {
  isValid: boolean;
  timeRemaining: number;
  expiresAt: Date | null;
  shouldRefresh: boolean;
} => {
  const accessToken = localStorage.getItem('accessToken');
  
  if (!accessToken) {
    return {
      isValid: false,
      timeRemaining: 0,
      expiresAt: null,
      shouldRefresh: false,
    };
  }
  
  const timeRemaining = getTokenTimeRemaining(accessToken);
  const isValid = timeRemaining > 0;
  const expiresAt = isValid ? new Date(Date.now() + (timeRemaining * 1000)) : null;
  const shouldRefresh = willTokenExpireSoon(accessToken, 5);
  
  return {
    isValid,
    timeRemaining,
    expiresAt,
    shouldRefresh,
  };
}; 