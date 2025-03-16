import { useQuery } from '@tanstack/react-query';

import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useAgencySubscriptions(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  status?: string;
  agencyId?: string;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
  userId?: string;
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
    queryKey: ['invoices', body, params.userId],
    queryFn: () => 
      params.userId 
        ? subscriptionService.getAgencySubscriptionList(body, params.userId).then(res => res.data)
        : subscriptionService.getHistorySubscription(body).then(res => res.data),
  });
}
