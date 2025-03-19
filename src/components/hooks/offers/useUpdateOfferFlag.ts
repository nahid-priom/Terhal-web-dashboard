import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Offers from '@/apis/offers';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const offersService = new Offers(axiosInstance);

export function useUpdateOfferFlag() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  const mutation = useMutation({
    mutationFn: ({ id, data }: { id: any; data: any }) =>
      offersService.updateFlag(id, data),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['offerFlag'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });

  const setTrend = (id: string) => {
    return mutation.mutateAsync({
      id,
      data: { flag: 'trend' }
    });
  };

  const setNewly = (id: string) => {
    return mutation.mutateAsync({
      id,
      data: { flag: 'newly' }
    });
  };

  const removeTrend = (id: string) => {
    return mutation.mutateAsync({
      id,
      data: { flag: 'trend', remove: true }
    });
  };

  const removeNewly = (id: string) => {
    return mutation.mutateAsync({
      id,
      data: { flag: 'newly', remove: true }
    });
  };

  return {
    setTrend,
    setNewly,
    removeTrend,
    removeNewly,
    isLoading: mutation.isPending
  };
}
