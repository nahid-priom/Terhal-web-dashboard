import { useQuery } from '@tanstack/react-query';

import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useCurrentAgencyActiveSubscription() {
  return useQuery<any>({
    queryKey: ['currentAgencyActiveSubscription'],
    queryFn: async () => {
      const resp = await subscriptionService.getCurrentAgencyActiveSubscription();
      return resp.data.data;
    },
  });
}
