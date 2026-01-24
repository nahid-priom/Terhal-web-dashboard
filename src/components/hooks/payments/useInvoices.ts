import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

type InvoiceParams = {
  page?: number;
  take?: number;
  searchTerm?: string;
  status?: string;
  esimStatus?: string;
  agencyName?: string;
  agencyId?: string;
  invoiceId?: string;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
  needsESim?: boolean;
};

export function useInvoices(params: InvoiceParams) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    filters: [],
    sort: params.sortBy
      ? { sortBy: params.sortBy, order: params.order || 'ASC' }
      : undefined,
  };

  if (params.searchTerm) {
    body.searchTerm = params.searchTerm;
  }

  if (params.status) {
    body.filters.push({ field: 'status', operation: 'equal', value: params.status });
  }

  if (params.esimStatus) {
    body.filters.push({ field: 'esimStatus', operation: 'equal', value: params.esimStatus });
  }

  if (params.agencyName) {
    body.filters.push({ field: 'agencyName', operation: 'contains', value: params.agencyName });
  }

  if (params.needsESim) {
    body.filters.push({ field: 'needsESim', operation: 'equal', value: params.needsESim });
  }

  return useQuery({
    queryKey: ['invoices', body],
    queryFn: () => invoicesService.getList(body).then(res => res.data),
  });
}

/* ======================================================
    DELETED INVOICES
====================================================== */

export function useDeletedInvoices(params: InvoiceParams) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    sort: params.sortBy
      ? { sortBy: params.sortBy, order: params.order || 'ASC' }
      : undefined,
  };

  if (params.searchTerm) {
    body.searchTerm = params.searchTerm;
  }

  if (params.agencyName) {
    body.filters = [
      { field: 'agencyName', operation: 'contains', value: params.agencyName },
    ];
  }

  return useQuery({
    queryKey: ['deleted-invoices', body],
    queryFn: () => invoicesService.getDeletedList(body).then(res => res.data),
  });
}

/* ======================================================
    RESTORE DELETED INVOICE
   Endpoint: PATCH /invoices/:id/restore
====================================================== */

export function useRestoreInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) =>
      invoicesService.restoreDeleted(invoiceId),

    onSuccess: () => {
      // Refetch active invoices
      queryClient.invalidateQueries({ queryKey: ['invoices'] });

      // Refetch deleted invoices
      queryClient.invalidateQueries({ queryKey: ['deleted-invoices'] });
    },
  });
}
