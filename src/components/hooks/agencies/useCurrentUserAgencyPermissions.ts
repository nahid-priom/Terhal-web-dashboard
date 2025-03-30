import { useQuery } from '@tanstack/react-query';

import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

const usersService = new Users(axiosInstance);

interface AgencyPermissions {
  canCreateOffers: boolean;
  canEditOffers: boolean;
  canRespondToRequests: boolean;
}

export function useCurrentUserAgencyPermissions() {
  return useQuery<AgencyPermissions>({
    queryKey: ['currentUserAgencyPermissions'],
    queryFn: async () => {
      const resp = await usersService.getUserPermissions();
      return resp.data.data;
    },
  });
}
