import { useMutation } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import type { ILogin } from '@/apis/auth';
import Auth from '@/apis/auth';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

const extractData = (response: AxiosResponse<any>): any => {
  if (response?.data?.data) {
    return response.data.data;
  }
  throw new Error('Invalid response format');
};

export const useAuth = () => {
  const router = useRouter();
  const { toast } = useToast();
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
    const role = localStorage.getItem('role');
    const redirectPath = role === 'accountant' ? `/${locale}/panel/agencies` : `/${locale}/panel/offers`;
    router.push(redirectPath);
    toast({
      variant: 'success',
      description: t('rootLayout.welcome_to_panel'),
    });
  };

  const mutation = useMutation({
    mutationFn: async ({ data, locale }: { data: Readonly<ILogin>; locale: string }) => {
      const response = await auth.login(data); // Call the login API
      return { response, locale }; // Return both response and locale
    },
    onSuccess: ({ response, locale }) => {
      const userData = extractData(response);
      if (!userData) {
    // Treat it as failed login
    toast({
      variant: 'error',
      type: 'foreground',
      description: t('rootLayout.invalid_creds'),
    });
    return; //  STOP redirect, stop crash, stop reload
  }

  saveUserSession(userData);
  handleSuccess(locale);
    },
    onError: (error: any) => {
      console.error(error);
      const errors = error.response?.data?.errors;
      if (Array.isArray(errors)) {
        errors.forEach((err) => {
          toast({
            variant: 'error',
            type: 'foreground',
            description: err,
          });
        });
      } else {
        toast({
          variant: 'error',
          type: 'foreground',
          description: t('rootLayout.invalid_creds')||
            error.response?.data?.message ||
            error.message ||
            'An error occurred',
        });
      }
    },
  });
 const agencyLoginMutation = useMutation({
    mutationFn: async ({ data, locale }: { data: any; locale: string }) => {
      const response = await axiosInstance.post("/auth/agency/login", data);
      return { response, locale };
    },
    onSuccess: ({ response, locale }) => {
      const userData = extractData(response);
   if (!userData) {
    // Treat it as failed login
    toast({
      variant: 'error',
      type: 'foreground',
      description: t('rootLayout.invalid_creds'),
    });
    return; //  STOP redirect, stop crash, stop reload
  }

  saveUserSession(userData);
  handleSuccess(locale);
    },
    onError: (error: any) => {
      console.error(error);
      const errors = error.response?.data?.errors;
      if (Array.isArray(errors)) {
        errors.forEach((err) => {
          toast({
            variant: "error",
            type: "foreground",
            description: err,
          });
        });
      } else {
        toast({
          variant: "error",
          type: "foreground",
          description:t('rootLayout.invalid_creds')||
            error.response?.data?.message ||
            error.message ||
            "An error occurred",
        });
      }
    },
  });
  const loginSubmit = (data: Readonly<ILogin>, locale: string = 'en') => {
    mutation.mutate({ data, locale });
  };
 
  const agencyLoginSubmit = (data: any, locale: string = "en") => {
    agencyLoginMutation.mutate({ data, locale });
  };

  return {
    loginSubmit,
    agencyLoginSubmit,
    loading: mutation.status === 'pending', // Use "pending" instead of "loading"
  };
};
