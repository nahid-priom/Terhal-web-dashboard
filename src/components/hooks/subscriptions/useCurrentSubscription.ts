import { useQuery } from '@tanstack/react-query';

import axiosInstance from '@/libs/axiosInstance';
import Subscriptions, { ICreateSubscription } from '@/apis/subscription';

const subscriptionService = new Subscriptions(axiosInstance);

export function useCurrentSubscription(id: string) {
  return useQuery<ICreateSubscription, Error, ICreateSubscription, readonly [string, string]>({
    queryKey: ['offer', id],
    queryFn: async () => {
      const resp = await subscriptionService.getCurrentSubscription(id);
      return resp.data.data;
    },
    enabled: !!id,
  });
}
