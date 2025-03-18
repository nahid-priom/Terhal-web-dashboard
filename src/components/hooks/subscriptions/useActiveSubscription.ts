import { useQuery } from '@tanstack/react-query';

import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useActiveSubscription(userId: string) {
  return useQuery<any>({
    queryKey: ['activeSubscription'],
    queryFn: async () => {
      const resp = await subscriptionService.getActiveSubscription(userId);
      return resp.data.data;
    },
  });
}
