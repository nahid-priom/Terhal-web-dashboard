import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Requests from '@/apis/request';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const requestsService = new Requests(axiosInstance);

export function useRemoveRequest() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: (offerId: string) => requestsService.remove(offerId),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_removed'),
      });
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });
}
