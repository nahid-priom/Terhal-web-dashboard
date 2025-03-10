import { useQuery } from '@tanstack/react-query';

import type { ITransaction } from '@/apis/invoices';
import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

export function useTransactions(id: string) {
  return useQuery<any, Error, ITransaction[], readonly [string, string]>({
    queryKey: ['invoiceTransactions', id],
    queryFn: async () => {
      const resp = await invoicesService.getTransactions(id);
      return resp.data.data;
    },
    enabled: !!id,
  });
}
