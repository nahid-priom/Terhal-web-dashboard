import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import type { IGetMeResp } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

export const useMe = (locale: any) => {
  const router = useRouter();
  const { toast } = useToast();
  const [me, setMe] = useState<IGetMeResp['data'] | null>(null);
  const users = new Users(axiosInstance);

  const getMe = async () => {
    try {
      const resp = await users.getMe();
      setMe(resp.data.data);
    }
    catch (error: any) {
      console.error('Failed to fetch user data:', error);
      toast({
        variant: "error",
        type: 'foreground',
        description: error.message || 'Error fetching user data.',
      });
      router.push(`/${locale}/sign-in`);
    }
  };

  useEffect(() => {
    if (localStorage.getItem('accessToken')) {
      getMe();
    }
    else {
      router.push(`/${locale}/sign-in`);
    }
  }, []);

  return me;
};
