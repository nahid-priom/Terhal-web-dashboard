import { useQuery } from '@tanstack/react-query';

import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

interface AgencyPermissions {
  canCreate: boolean;
  canEdit: boolean;
}

export function useCurrentAgencyPermissions(userId: string, subscriptionId?: string) {
  return useQuery<AgencyPermissions>({
    queryKey: ['currentAgencyPermissions', userId, subscriptionId],
    queryFn: async () => {
      const resp = await subscriptionService.getCurrentAgencyPermissions(userId, subscriptionId);
      return resp.data.data;
    },
  });
}
