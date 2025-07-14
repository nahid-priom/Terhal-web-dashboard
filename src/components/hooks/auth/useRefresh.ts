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

    if (refreshToken) {
      try {
        // Call the API to refresh the token
        const response = await auth.revalidateToken(refreshToken);

        // Extract tokens from the response data
        const { accessToken, refreshToken: newRefreshToken } = extractData<{
          accessToken: string;
          refreshToken: string;
        }>(response);

        // Validate and save the new tokens
        if (accessToken && newRefreshToken) {
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
        }
        else {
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
        router.push('/ar/sign-in');
      }
    }
  };
  useEffect(() => {
    const timer = setInterval(
      () => {
        // Only refresh if token needs refresh (expires within 5 minutes)
        if (shouldRefreshToken(5)) {
          callRefreshToken();
        }
      },
      2 * 60 * 1000, // Check every 2 minutes

      // 5 * 24 * 60 * 60 * 1000, // Code for 5 days

    );

    return () => clearInterval(timer);
  }, []);
};
