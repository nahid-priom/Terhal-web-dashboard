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
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export function useAgencies({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  sortBy,
  order = 'ASC',
}: UseAgenciesOptions = {}) {
  return useQuery<
    IGetUserListResp,
    Error,
    IGetUserListResp,
    readonly [string, number, number, string, boolean, string?,string?]
  >({
    queryKey: ['agencies', page, take, searchTerm, all, sortBy, order] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [{ field: 'role', operation: 'equal', value: 'agency' }],
        sort: sortBy ? { sortBy, order } : undefined,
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
