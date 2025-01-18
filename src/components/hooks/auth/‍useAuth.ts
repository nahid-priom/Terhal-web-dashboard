import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { ILogin } from '@/apis/auth';
import Auth from '@/apis/auth';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

// Helper function for safe data extraction
const extractData = (response: any): any => {
  if (response?.data?.data) {
    return response.data.data;
  }
  throw new Error('Invalid response format');
};

export const useAuth = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const auth = new Auth(axiosInstance);
  const t = useTranslations('translations');

  const saveUserSession = (data: { accessToken: string; refreshToken: string; role: string }) => {
    const { accessToken, refreshToken, role } = data;

    // Save session data
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('role', role);
  };

  const handleSuccess = (locale: string) => {
    // Navigate to the user's panel
    router.push(`/${locale}/panel/offers`);

    // Show success toast
    toast({
      variant: 'success',
      description: t('rootLayout.welcome_to_panel'),
    });
  };

  const loginSubmit = async (data: Readonly<ILogin>, locale: string = 'en') => {
    try {
      setLoading(true);

      // Make the login request
      const resp = await auth.login(data);

      // Extract data using the helper
      const userData = extractData(resp);

      // Save user session and handle success
      saveUserSession(userData);
      handleSuccess(locale);
    }
    catch (error: any) {
      console.error(error);

      // Show error toast
      toast({
        variant: 'error',
        type: 'foreground',
        description: error.response?.data?.message || error.message || 'An error occurred',
      });
    }
    finally {
      setLoading(false);
    }
  };

  return { loginSubmit, loading };
};
