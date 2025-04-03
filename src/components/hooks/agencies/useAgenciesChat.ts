import { useQuery } from '@tanstack/react-query';
import type { IGetUserListResp } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

interface UseAgenciesChatOptions {
  agencyId: any;
  page?: number;
  take?: number;
  searchTerm?: string;
  all?: boolean;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
  status?: string;
}

export function useAgenciesChat({
  agencyId,
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  sortBy,
  order = 'ASC',
  status,
}: UseAgenciesChatOptions) {
  return useQuery<
    IGetUserListResp,
    Error,
    IGetUserListResp,
    readonly [string, number,number,   number, string, boolean, string?, string?, string?]
  >({
    queryKey: ['agenciesChat', agencyId, page, take, searchTerm, all, sortBy, order, status] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
      };

      if (searchTerm) {
        body.searchTerm = searchTerm;
      }

      if (status) {
        body.filters.push({ field: 'latestSubscriptionStatus', operation: 'equal', value: status });
      }

      const resp = await usersApi.getAgencyChats(agencyId, body);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}
