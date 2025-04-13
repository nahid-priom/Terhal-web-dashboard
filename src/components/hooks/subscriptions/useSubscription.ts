import { useQuery } from '@tanstack/react-query';

import axiosInstance from '@/libs/axiosInstance';
import Subscriptions from '@/apis/subscription';

const subscriptionService = new Subscriptions(axiosInstance);

export function useSubscription(id: string) {
  return useQuery<any>({
    queryKey: ['subscription', id],
    queryFn: async () => {
      const resp = await subscriptionService.getSubscription(id);
      return resp.data.data;
    },
    enabled: !!id,
  });
}
