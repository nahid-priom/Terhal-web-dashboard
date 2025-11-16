import { useQuery } from '@tanstack/react-query';

import axiosInstance from '@/libs/axiosInstance';
import Requests from '@/apis/request';

const requestsService = new Requests(axiosInstance);

export function useESIMs(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  status?: string;
  agencyId?: string;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    filters: [],
    sort: params.sortBy ? { sortBy: params.sortBy, order: params.order || 'ASC' } : undefined,
  };

  if (params.searchTerm) {
    body.searchTerm = params.searchTerm;
  }

  return useQuery({
    queryKey: ['eSIMs', body],
    queryFn: () => requestsService.getESimList(body).then(res => res?.data),
  });
}
