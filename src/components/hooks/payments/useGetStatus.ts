import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { IInvoiceGetStatus } from '@/apis/invoices';
import Invoices from '@/apis/invoices';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

export function useCreateInvoice() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<IInvoiceGetStatus, Error, IInvoiceGetStatus>({
    mutationFn: async (data: IInvoiceGetStatus): Promise<IInvoiceGetStatus> => {
      const response = await invoicesService.getStatusList(data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      queryClient.invalidateQueries({ queryKey: ['getStatus'] });
    },
  });
}
