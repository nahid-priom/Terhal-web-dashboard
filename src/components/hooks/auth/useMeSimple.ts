import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import type { IGetMeResp } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';
import useAuthStore from '@/store/authStore';

import { useToast } from '../common/use-toast';

export const useMeSimple = (locale: string) => {
  const router = useRouter();
  const { toast } = useToast();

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

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      void fetchMe();
    }
    else {
      router.push(`/${locale}/sign-in`);
    }
  }, []);

  return { me, loading, refetch: fetchMe };
};