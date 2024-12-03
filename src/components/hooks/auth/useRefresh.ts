import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import Auth from '@/apis/auth';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

export const useRefreshToken = () => {
  const router = useRouter();
  const { toast } = useToast();
  const auth = new Auth(axiosInstance);

  const callRefreshToken = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        const {
          data: { accessToken, refreshToken: newRefreshToken },
        } = await auth.revalidateToken(refreshToken);
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);
      }
      catch (error: any) {
        router.push(`/ar/sign-in`);
        toast({
          variant: "error",
          type: 'background',
          description: error.message,
        });
      }
      finally {
      }
    }
  };

  useEffect(() => {
    const timer = setInterval(
      () => {
        callRefreshToken();
      },
      2 * 60 * 1000,
    );

    return () => clearInterval(timer);
  }, []);
};
