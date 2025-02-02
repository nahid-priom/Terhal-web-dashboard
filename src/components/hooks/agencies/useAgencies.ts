import { useQuery } from '@tanstack/react-query';

import type { IGetUserListResp } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

interface UseAgenciesOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
}

export function useAgencies({
  page = 1,
  take = 10,
  searchTerm = '',
}: UseAgenciesOptions = {}) {
  return useQuery<
    IGetUserListResp,
    Error,
    IGetUserListResp,
    readonly [string, number, number, string]
  >({
    queryKey: ['agencies', page, take, searchTerm] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take },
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
