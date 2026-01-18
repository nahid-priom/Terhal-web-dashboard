import { useMutation } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import type { ILogin } from '@/apis/auth';
import Auth from '@/apis/auth';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';
import { setSentryUser } from '@/utils/Helpers';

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

  const saveUserSession = (data: {
    accessToken: string;
    refreshToken: string;
    role: string;
  }) => {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('role', data.role);
  };

  const handleSuccess = (locale: string) => {
    const role = localStorage.getItem('role');
    const redirectPath =
      role === 'accountant'
        ? `/${locale}/panel/agencies`
        : `/${locale}/panel/offers`;

    router.push(redirectPath);
    toast({
      variant: 'success',
      description: t('rootLayout.welcome_to_panel'),
    });
  };

  /* ================= LOGIN ================= */
  const mutation = useMutation({
    mutationFn: async ({ data, locale }: { data: Readonly<ILogin>; locale: string }) => {
      const response = await auth.login(data);
      return { response, locale };
    },
    onSuccess: ({ response, locale }) => {
      const userData = extractData(response);
      if (!userData) {
        toast({
          variant: 'error',
          type: 'foreground',
          description: t('rootLayout.invalid_creds'),
        });
        return;
      }
      setSentryUser({id:userData?.id??"no_id",email:userData?.email??"no_email",role:userData?.role??"no_role"})

      saveUserSession(userData);
      handleSuccess(locale);
    },
    onError: (error: any) => {
      const errors = error.response?.data?.errors;
      if (Array.isArray(errors)) {
        errors.forEach((err) =>
          toast({ variant: 'error', type: 'foreground', description: err })
        );
      } else {
        toast({
          variant: 'error',
          type: 'foreground',
          description:
            t('rootLayout.invalid_creds') ||
            error.response?.data?.message ||
            error.message,
        });
      }
    },
  });

  /* ================= AGENCY LOGIN ================= */
  const agencyLoginMutation = useMutation({
    mutationFn: async ({ data, locale }: { data: any; locale: string }) => {
      const response = await axiosInstance.post('/auth/agency/login', data);
      return { response, locale };
    },
    onSuccess: ({ response, locale }) => {
      const userData = extractData(response);
      if (!userData) {
        toast({
          variant: 'error',
          type: 'foreground',
          description: t('rootLayout.invalid_creds'),
        });
        return;
      }

      saveUserSession(userData);
      handleSuccess(locale);
    },
    onError: (error: any) => {
      const errors = error.response?.data?.errors;
      if (Array.isArray(errors)) {
        errors.forEach((err) =>
          toast({ variant: 'error', type: 'foreground', description: err })
        );
      } else {
        toast({
          variant: 'error',
          type: 'foreground',
          description:
            t('rootLayout.invalid_creds') ||
            error.response?.data?.message ||
            error.message,
        });
      }
    },
  });

  /* ================= FORGOT PASSWORD ================= */
  const forgotPasswordMutation = useMutation({
    mutationFn: async (email: string) => {
      return axiosInstance.post('/auth/forgot-password', { email });
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('auth.otpSent'),
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description:
          error.response?.data?.errors?.join(", ") ||
          error.response?.data?.error?.join(", ") ||
          error.response?.data?.message ||
          t('auth.failed'),
      });
    },
  });

  /* ================= RESET PASSWORD ================= */
  const resetPasswordMutation = useMutation({
    mutationFn: async (data: {
      email: string;
      otp: string;
      newPassword: string;
    }) => {
      return axiosInstance.post('/auth/reset-password', data);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('auth.success'),
      });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description:
          error.response?.data?.message ||
          t('auth.failed'),
      });
    },
  });

  /* ================= SUBMIT FUNCTIONS ================= */
  const loginSubmit = (data: Readonly<ILogin>, locale: string = 'en') => {
    mutation.mutate({ data, locale });
  };

  const agencyLoginSubmit = (data: any, locale: string = 'en') => {
    agencyLoginMutation.mutate({ data, locale });
  };

  const forgotPasswordSubmit = (email: string) => {
    forgotPasswordMutation.mutate(email);
  };

  const resetPasswordSubmit = (data: {
    email: string;
    otp: string;
    newPassword: string;
  }) => {
    resetPasswordMutation.mutate(data);
  };

  return {
    loginSubmit,
    agencyLoginSubmit,
    forgotPasswordSubmit,
    resetPasswordSubmit,
    errorForgot: forgotPasswordMutation.isError,
    errorReset: resetPasswordMutation.isError,
    loading: mutation.isPending,
    forgotLoading: forgotPasswordMutation.isPending,
    resetLoading: resetPasswordMutation.isPending,
  };
};
