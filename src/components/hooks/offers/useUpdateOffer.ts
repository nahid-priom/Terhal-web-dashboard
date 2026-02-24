import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Offers from '@/apis/offers';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const offersService = new Offers(axiosInstance);

export function useUpdateOffer() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      offersService.updateV2(id, data),
    onSuccess: (response, variables) => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      const updatedOffer = response?.data?.data;
      if (updatedOffer) {
        queryClient.setQueryData(['offer', variables.id], updatedOffer);
      } else {
        queryClient.invalidateQueries({ queryKey: ['offer', variables.id] });
        queryClient.refetchQueries({ queryKey: ['offer', variables.id] });
      }
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });
}
export function useUpdateOfferStatus() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: ({ id, data }: { id: any; data: any }) =>
      offersService.updateStatus(id, data),
    onSuccess: (response, variables) => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      const updatedOffer = response?.data?.data;
      if (updatedOffer) {
        queryClient.setQueryData(['offer', variables.id], updatedOffer);
      } else {
        queryClient.invalidateQueries({ queryKey: ['offer', variables.id] });
        queryClient.refetchQueries({ queryKey: ['offer', variables.id] });
      }
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });
}
