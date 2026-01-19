import { useQuery } from '@tanstack/react-query';

import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

export function useInvoices(params: {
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
}) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    filters: [],
    sort: params.sortBy ? { sortBy: params.sortBy, order: params.order || 'ASC' } : undefined,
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
