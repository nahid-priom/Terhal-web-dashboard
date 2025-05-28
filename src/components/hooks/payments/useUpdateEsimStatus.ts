import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';
import Invoices from '@/apis/invoices';

const invoicesService = new Invoices(axiosInstance);

export function useUpdateEsimStatus() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');
  let toastShown = false;

  return useMutation({
    mutationFn: ({ id, data }: { id: any; data: any }) =>
      invoicesService.updateEsimStatus(id, data),
    onSuccess: () => {
      if (!toastShown) {
        toast({
          variant: 'success',
          description: t('common.message.item_updated'),
        });
        toastShown = true;
      }
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });
}
