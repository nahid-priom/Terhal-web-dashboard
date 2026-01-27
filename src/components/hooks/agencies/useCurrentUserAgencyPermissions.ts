import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';
import { useToast } from '@/components/hooks/common/use-toast';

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

export function useCurrentUserAgencyPermissions(
  options?: UseCurrentUserAgencyPermissionsOptions
) {
  const { toast } = useToast();

  return useQuery<AgencyPermissions>({
    queryKey: ['currentUserAgencyPermissions'],
    queryFn: async () => {
      try {
        const resp = await usersService.getUserPermissions();
        return resp.data.data;
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;

          toast({
            variant: 'error',
            description:
              status === 403
                ? 'You do not have permission to access agency actions.'
                : 'Failed to load agency permissions. Please try again.',
          });
        } else {
          toast({
            variant: 'error',
            description: 'Something went wrong while loading permissions.',
          });
        }

        // let react-query handle isError / error states
        throw error;
      }
    },
    enabled: options?.enabled !== false,
    retry: false, // avoid retrying on permission errors
  });
}
