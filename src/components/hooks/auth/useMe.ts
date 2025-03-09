import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import type { ICreateUser, IGetMeResp } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';
import useAuthStore from '@/store/authStore';

import { useToast } from '../common/use-toast';

export const useMe = (locale: string) => {
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations('translations');

  const [me, setMe] = useState<IGetMeResp['data'] | null>(null);
  const [loading, setLoading] = useState(true);
  const usersApi = new Users(axiosInstance);

  const fetchMe = async () => {
    setLoading(true);
    try {
      const resp = await usersApi.getMe();
      setMe(resp.data.data);
      useAuthStore.getState().setUserId(resp?.data?.data?.id);
      useAuthStore.getState().setAgencyBalance(resp?.data?.data?.agencyBalance);
    }
    catch (error: any) {
      console.error('Failed to fetch user data:', error);
      toast({
        variant: 'error',
        type: 'foreground',
        description: error.message || 'Error fetching user data.',
      });
      router.push(`/${locale}/sign-in`);
    }
    finally {
      setLoading(false);
    }
  };

  const onUpdateUser = async (id: string, data: Partial<ICreateUser>) => {
    setLoading(true);
    try {
      await usersApi.updateUser(id, data);
      await fetchMe();

      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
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

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      void fetchMe();
    }
    else {
      router.push(`/${locale}/sign-in`);
    }
  }, []);

  return { me, onUpdateUser, loading };
};
