import { useQuery } from '@tanstack/react-query';

import Offers from '@/apis/offers';
import axiosInstance from '@/libs/axiosInstance';

const offersService = new Offers(axiosInstance);

export function useOffers(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  category?: string;
  agency?: string;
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
  if (params.category) {
    body.filters.push({ field: 'category', operation: 'equal', value: params.category });
  }
  if (params.agency) {
    body.filters.push({ field: 'agency', operation: 'equal', value: params.agency });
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
    queryKey: ['offers', body],
    queryFn: () => offersService.getList(body).then(res => res.data),
  });
}
