import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateDiscount, ICreateDiscountResp } from '@/apis/discount';
import Discounts from '@/apis/discount';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const discountsService = new Discounts(axiosInstance);

export function useCreateDiscount() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICreateDiscountResp, Error, ICreateDiscount>({
    mutationFn: async (data: ICreateDiscount): Promise<ICreateDiscountResp> => {
      const response = await discountsService.create(data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      queryClient.invalidateQueries({ queryKey: ['discount'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error.response.data.errors,
      });
    },
  });
}
