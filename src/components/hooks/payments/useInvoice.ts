import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { IInvoiceDetail } from '@/apis/invoices';
import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

/* ======================
   GET INVOICE DETAILS
====================== */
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

/* ======================
   DELETE INVOICE (ADMIN)
====================== */
export function useDeleteInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invoiceId: string) => {
      return axiosInstance.delete(`/invoices/${invoiceId}/admin-delete`);
    },
    onSuccess: (_, invoiceId) => {
      // invalidate related caches
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.removeQueries({ queryKey: ['invoice', invoiceId] });
    },
  });
}
