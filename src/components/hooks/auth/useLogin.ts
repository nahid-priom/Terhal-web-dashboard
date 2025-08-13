import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

interface ILoginProps {
  username: string;
  password: string;
}

interface ILoginResp {
  accessToken: string;
  refreshToken: string;
  role: string;
}

export const useLogin = (locale: string) => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const t = useTranslations('translations');

  const onLoginSubmit = async (data: Readonly<ILoginProps>) => {
    try {
      setLoading(true);
      const resp = await axiosInstance.post<ILoginResp>('/auth/login', data);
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

  return { onLoginSubmit, loading };
};
