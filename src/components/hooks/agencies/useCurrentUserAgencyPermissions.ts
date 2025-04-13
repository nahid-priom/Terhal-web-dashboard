import { useQuery } from '@tanstack/react-query';

import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

const usersService = new Users(axiosInstance);

interface AgencyPermissions {
  canCreateOffers: boolean;
  canEditOffers: boolean;
  canRespondToRequests: boolean;
  canEditResponse: boolean;
  reason?: string;
}

interface UseCurrentUserAgencyPermissionsOptions {
  enabled?: boolean;
}

export function useCurrentUserAgencyPermissions(options?: UseCurrentUserAgencyPermissionsOptions) {
  return useQuery<AgencyPermissions>({
    queryKey: ['currentUserAgencyPermissions'],
    queryFn: async () => {
      const resp = await usersService.getUserPermissions();
      return resp.data.data;
    },
    enabled: options?.enabled !== false,
  });
}
