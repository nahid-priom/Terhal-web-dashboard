import { useQuery } from '@tanstack/react-query';
import Discounts from '@/apis/discount';
import axiosInstance from '@/libs/axiosInstance';

const discountsService = new Discounts(axiosInstance);
export function useDiscounts(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
   sortBy?: string;
  order?: 'ASC' | 'DESC';
  status?: string;
}) {
   const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10, all: false },
    filters: [],
    sort: params.sortBy ? { sortBy: params.sortBy, order: params.order || 'ASC' } : undefined,
  
  };

  if (params.searchTerm) {
    body.searchTerm = params.searchTerm;
  }
  if (params.status) {
    body.filters.push({ field: 'status', value: params.status, operation: 'equal' });
  }
  return useQuery({
    queryKey: ['discounts', body],
    queryFn: () => discountsService.getList(body).then(res => res?.data),
  });
}
