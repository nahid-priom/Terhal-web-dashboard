import { useQuery } from '@tanstack/react-query';

import type { IGetUserListResp } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

interface UseAgenciesOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
  all?: boolean;
}

export function useAgencies({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
}: UseAgenciesOptions = {}) {
  return useQuery<
    IGetUserListResp,
    Error,
    IGetUserListResp,
    readonly [string, number, number, string, boolean]
  >({
    queryKey: ['agencies', page, take, searchTerm, all] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [{ field: 'role', operation: 'equal', value: 'agency' }],
      };
      if (searchTerm) {
        body.searchTerm = searchTerm;
      }
      const resp = await usersApi.getUserList(body);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}
