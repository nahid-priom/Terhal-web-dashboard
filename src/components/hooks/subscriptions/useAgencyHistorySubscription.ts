import { useQuery } from '@tanstack/react-query';

import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useAgencyHistorySubscription(userId: string) {
  return useQuery<any>({
    queryKey: ['historySubscription'],
    queryFn: async () => {
      const resp = await subscriptionService.getAgencyHistorySubscription(userId);
      return resp.data.data;
    },
  });
}
