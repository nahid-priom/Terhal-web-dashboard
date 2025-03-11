import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { IInvoiceGetStatus } from '@/apis/invoices';
import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation<IInvoiceGetStatus, Error, IInvoiceGetStatus>({
    mutationFn: async (data: IInvoiceGetStatus): Promise<IInvoiceGetStatus> => {
      const response = await invoicesService.getStatusList(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getStatus'] });
    },
  });
}
