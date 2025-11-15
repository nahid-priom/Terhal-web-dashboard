import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import Auth from '@/apis/auth';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';
import { shouldRefreshToken } from '@/utils/authUtils';

import { useToast } from '../common/use-toast';

export const useRefreshToken = () => {
  const router = useRouter();
  const { toast } = useToast();
  const auth = new Auth(axiosInstance);

  const callRefreshToken = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    const accessToken = localStorage.getItem('accessToken');

    // Don't refresh if no refresh token or if access token is still valid
    if (!refreshToken || (accessToken && !shouldRefreshToken(5))) {
      return;
    }

    try {
      console.log('Refreshing access token...');
      
      // Call the API to refresh the token
      const response = await auth.revalidateToken(refreshToken);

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
    }
    catch (error: any) {
      console.error('Refresh token failed:', error.message);

      // Show error toast
      toast({
        variant: 'error',
        type: 'background',
        description: 'Session expired. Please log in again.',
      });

      // Clear tokens and redirect
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('role');
      // router.push('/en/sign-in');
      router.refresh()
    }
  };
  useEffect(() => {
    // Initial check on mount
    callRefreshToken();

    const timer = setInterval(
      () => {
        // Only refresh if token needs refresh (expires within 5 minutes)
        if (shouldRefreshToken(5)) {
          callRefreshToken();
        }
      },
      2 * 60 * 1000 // Check every 2 minutes
    );

    return () => clearInterval(timer);
  }, []);

  // Return the manual refresh function for external use
  return {
    refreshToken: callRefreshToken,
  };
};
