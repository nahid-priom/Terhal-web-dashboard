import { useQuery } from '@tanstack/react-query';

import Invoices from '@/apis/invoices';
import axiosInstance from '@/libs/axiosInstance';

const invoicesService = new Invoices(axiosInstance);

export function useInvoices(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  status?: string;
  agencyId?: string;
}) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    filters: [],
  };

  if (params.searchTerm) {
    body.searchTerm = params.searchTerm;
  }

  if (params.status) {
    body.filters.push({ field: 'status', operation: 'equal', value: params.status });
  }

  if (params.agencyId) {
    body.filters.push({ field: 'agencyId', operation: 'equal', value: params.agencyId });
  }
  return useQuery({
    queryKey: ['invoices', body],
    queryFn: () => invoicesService.getList(body).then(res => res.data),
  });
}
