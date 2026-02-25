import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import type { IRequestSchema } from '@/apis/request';
import axiosInstance from '@/libs/axiosInstance';
import Requests from '@/apis/request';
import { AxiosError } from 'axios';
import { useToast } from '../common/use-toast';
import { useRouter, usePathname } from 'next/navigation';

const requestsService = new Requests(axiosInstance);

/** Extract locale from path (e.g. /en/panel/... or /ar/...) */
function getLocaleFromPath(pathname: string): string {
  const segment = pathname.split('/').filter(Boolean)[0];
  return segment === 'ar' ? 'ar' : 'en';
}

export function useRequest(id: string) {
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const locale = typeof pathname === 'string' ? getLocaleFromPath(pathname) : 'en';

  const query = useQuery<IRequestSchema, AxiosError>({
    queryKey: ['request', id],
    queryFn: async () => {
      const resp = await requestsService.getDetailV2(id);
      return resp.data.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (!query.error) return;
    const status = query.error.response?.status;

    if (status === 401) {
      toast({
        variant: 'error',
        description: 'Unauthorized. Please sign in again.',
      });
      router.replace(`/en/panel/requests`);
      return;
    }

    if (status && status >= 400) {
      toast({
        variant: 'error',
        description:
          'This request was sent while the agency was offline. The agency cannot see it now.',
      });
      router.replace(`/en/panel/requests`);
      return;
    }

    toast({
      variant: 'error',
      description: 'Something went wrong',
    });
  }, [query.error, toast, router, locale]);

  return query;
}

