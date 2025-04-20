import { useQuery } from '@tanstack/react-query';

import Requests from '@/apis/request';
import axiosInstance from '@/libs/axiosInstance';

const requestsService = new Requests(axiosInstance);

export function useRequests(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  status?: string;
  fromDate?: Date | null;
  toDate?: Date | null;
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
  if (params.fromDate && params.toDate) {
    const startOfDay = new Date(params.fromDate);
    const endOfDay = new Date(params.toDate);
    body.filters.push({
      field: 'startDate',
      operation: 'range',
      value: [startOfDay.toISOString(), endOfDay.toISOString()],
    });
  }

  return useQuery({
    queryKey: ['requests', body],
    queryFn: () => requestsService.getList(body).then(res => res.data),
  });
}
