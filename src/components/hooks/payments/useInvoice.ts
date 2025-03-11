import { useQuery } from '@tanstack/react-query';

import type { IInvoiceDetail } from '@/apis/invoices';
import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

export function useInvoice(id: string) {
  return useQuery<IInvoiceDetail, Error, IInvoiceDetail, readonly [string, string]>({
    queryKey: ['invoice', id],
    queryFn: async () => {
      const resp = await invoicesService.getDetail(id);
      return resp.data;
    },
    enabled: !!id,
  });
}
