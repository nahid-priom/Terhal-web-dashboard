import { useEffect, useState, useCallback } from 'react';

import { getTokenInfo, handleExpiredToken, shouldRefreshToken } from '@/utils/authUtils';

interface TokenStatus {
  isValid: boolean;
  timeRemaining: number;
  expiresAt: Date | null;
  shouldRefresh: boolean;
  isLoading: boolean;
}

interface UseTokenValidationOptions {
  checkInterval?: number; // Check interval in milliseconds (default: 30 seconds)
  autoRefreshThreshold?: number; // Minutes before expiry to trigger refresh (default: 5)
  onTokenExpired?: () => void; // Callback when token expires
  onTokenNeedsRefresh?: () => void; // Callback when token needs refresh
}

/**
 * Hook for monitoring JWT token status and handling expiration
 */
export const useTokenValidation = (options: UseTokenValidationOptions = {}) => {
  const {
    checkInterval = 30000, // 30 seconds
    autoRefreshThreshold = 5, // 5 minutes
    onTokenExpired,
    onTokenNeedsRefresh,
  } = options;

  // const router = useRouter();
  const [tokenStatus, setTokenStatus] = useState<TokenStatus>({
    isValid: false,
    timeRemaining: 0,
    expiresAt: null,
    shouldRefresh: false,
    isLoading: true,
  });

  /**
   * Check current token status
   */
  const checkTokenStatus = useCallback(() => {
    try {
      const tokenInfo = getTokenInfo();
      
      const newStatus: TokenStatus = {
        isValid: tokenInfo.isValid,
        timeRemaining: tokenInfo.timeRemaining,
        expiresAt: tokenInfo.expiresAt,
        shouldRefresh: tokenInfo.shouldRefresh,
        isLoading: false,
      };

      setTokenStatus(newStatus);

      // Handle expired token
      if (!tokenInfo.isValid && tokenInfo.timeRemaining === 0) {
        if (onTokenExpired) {
          onTokenExpired();
        } else {
          handleExpiredToken();
        }
        return;
      }

      // Handle token that needs refresh
      if (shouldRefreshToken(autoRefreshThreshold) && onTokenNeedsRefresh) {
        onTokenNeedsRefresh();
      }

    } catch (error) {
      console.error('Error checking token status:', error);
      setTokenStatus(prev => ({ ...prev, isLoading: false }));
    }
  }, [autoRefreshThreshold, onTokenExpired, onTokenNeedsRefresh]);

  /**
   * Force a token check
   */
  const forceCheck = useCallback(() => {
    checkTokenStatus();
  }, [checkTokenStatus]);

  /**
   * Get formatted time remaining string
   */
  const getFormattedTimeRemaining = useCallback((): string => {
    const { timeRemaining } = tokenStatus;
    
    if (timeRemaining <= 0) return 'Expired';
    
    const hours = Math.floor(timeRemaining / 3600);
    const minutes = Math.floor((timeRemaining % 3600) / 60);
    const seconds = timeRemaining % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  }, [tokenStatus.timeRemaining]);

  // Initial check and periodic monitoring
  useEffect(() => {
    // Initial check
    checkTokenStatus();

    // Set up periodic checking
    const interval = setInterval(checkTokenStatus, checkInterval);

    return () => {
      clearInterval(interval);
    };
  }, [checkTokenStatus, checkInterval]);

  // Listen for localStorage changes (token updates from other tabs)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'accessToken' || e.key === 'refreshToken') {
        checkTokenStatus();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [checkTokenStatus]);

  return {
    tokenStatus,
    forceCheck,
    getFormattedTimeRemaining,
    // Convenience getters
    isTokenValid: tokenStatus.isValid,
    isTokenExpired: !tokenStatus.isValid && tokenStatus.timeRemaining === 0,
    needsRefresh: tokenStatus.shouldRefresh,
    timeRemaining: tokenStatus.timeRemaining,
    expiresAt: tokenStatus.expiresAt,
    isLoading: tokenStatus.isLoading,
  };
}; 