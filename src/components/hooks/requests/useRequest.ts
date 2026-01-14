import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import type { IRequestSchema } from '@/apis/request';
import axiosInstance from '@/libs/axiosInstance';
import Requests from '@/apis/request';
import { AxiosError } from 'axios';
import { useTranslations } from 'next-intl';
import { useToast } from '../common/use-toast';
import { useRouter } from 'next/navigation';

const requestsService = new Requests(axiosInstance);




export function useRequest(id: string) {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const router = useRouter();

  const query = useQuery<IRequestSchema, AxiosError>({
    queryKey: ['request', id],
    queryFn: async () => {
      const resp = await requestsService.getDetail(id);
      return resp.data.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (query.error) {
      const status = query.error.response?.status;

      if ((status||400) >= 400) {
        toast({
          variant: 'error',
          description:
            'This request was sent while the agency was offline. The agency cannot see it now.',
        });
        router.replace(`/en/panel/requests`);
        return;
      }

      // Optional: generic error handling
      toast({
        variant: 'error',
        description: 'Something went wrong',
      });
    }
  }, [query.error, toast, t]);

  return query;
}

