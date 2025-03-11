import { useQuery } from '@tanstack/react-query';

import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useSubscriptions(params: {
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
    queryKey: ['invoices', body],
    queryFn: () => subscriptionService.getSubscriptionList(body).then(res => res.data),
  });
}
