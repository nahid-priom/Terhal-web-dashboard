import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';
import Discounts from '@/apis/discount';

const discountsService = new Discounts(axiosInstance);

export function useRemoveDiscount() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: (discountId: string) => discountsService.remove(discountId),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_removed'),
      });
      queryClient.invalidateQueries({ queryKey: ['discounts'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });
}
