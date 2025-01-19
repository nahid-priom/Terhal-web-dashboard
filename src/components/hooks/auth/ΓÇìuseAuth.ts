import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { ILogin } from '@/apis/auth';
import Auth from '@/apis/auth';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

export const useAuth = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const auth = new Auth(axiosInstance);
  const t = useTranslations('translations');

  const loginSubmit = async (data: Readonly<ILogin>, locale?: string) => {
    try {
      setLoading(true);
      const resp = await auth.login(data);
      localStorage.setItem('accessToken', resp.data.accessToken);
      localStorage.setItem('refreshToken', resp.data.refreshToken);
      localStorage.setItem('role', resp.data.role);
      router.push(`/${locale}/panel/offers`);
      toast({
        variant: 'success',
        description: t('rootLayout.welcome_to_panel'),
      });
    }
    catch (error: any) {
      console.error(error);
      toast({
        variant: 'error',
        type: 'foreground',
        description: error.message,
      });
    }
    finally {
      setLoading(false);
    }
  };

  return { loginSubmit, loading };
};
