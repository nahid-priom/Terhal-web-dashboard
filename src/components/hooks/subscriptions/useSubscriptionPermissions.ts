import { useQuery } from '@tanstack/react-query';

import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

interface SubscriptionPermissions {
  canCreate: boolean;
  canEdit: boolean;
}

export function useSubscriptionPermissions(userId: string, subscriptionId?: string) {
  return useQuery<SubscriptionPermissions>({
    queryKey: ['subscriptionPermissions', subscriptionId],
    queryFn: async () => {
      if(!userId || !subscriptionId) {
        console.log('no userid')
        return {
          canCreate: false,
          canEdit: false,
        };
      }   
      const resp = await subscriptionService.getCurrentAgencyPermissions(userId, subscriptionId);
      return resp.data.data;
    },
    enabled: !!subscriptionId,
  });
} 