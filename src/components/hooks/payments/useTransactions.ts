import { useQuery } from '@tanstack/react-query';

import type { IInvoiceDetail } from '@/apis/invoices';
import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

export function useTransactions(id: string) {
  return useQuery<IInvoiceDetail[], Error, IInvoiceDetail[], readonly [string, string]>({
    queryKey: ['invoiceTransactions', id],
    queryFn: async () => {
      const resp = await invoicesService.getTransactions(id);
      return resp.data;
    },
    enabled: !!id,
  });
}
