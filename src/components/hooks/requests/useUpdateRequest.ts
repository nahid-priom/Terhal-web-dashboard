import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Requests from '@/apis/request';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const requestsService = new Requests(axiosInstance);

export function useUpdateRequest() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: ({ id, data }: { id: any; data: any }) =>
      requestsService.update(id, data),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['request'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });
}
