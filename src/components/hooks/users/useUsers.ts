import { useQuery } from '@tanstack/react-query';
import type { IGetUserListResp } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

interface UseUsersOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
  all?: boolean;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
  status?: string;
  role?: string;
  gender?: string;
  nationality?: string;
}

export function useUsers({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  sortBy,
  order = 'ASC',
  status,
  role,
  gender,
  nationality,
}: UseUsersOptions = {}) {
  return useQuery<
    IGetUserListResp,
    Error,
    IGetUserListResp,
    readonly [string, number, number, string, boolean, string?, string?, string?, string?, string?, string?]
  >({
    queryKey: ['users', page, take, searchTerm, all, sortBy, order, status, role, gender, nationality] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
      };

      if (role) {
        body.filters.push({ field: 'role', operation: 'equal', value: role });
      }

      if (searchTerm) {
        body.searchTerm = searchTerm;
      }

      if (status) {
        body.filters.push({ field: 'latestSubscriptionStatus', operation: 'equal', value: status });
      }

      if (gender) {
        body.filters.push({ field: 'gender', operation: 'equal', value: gender });
      }

      if (nationality) {
        body.filters.push({ field: 'nationality', operation: 'equal', value: nationality });
      }

      const resp = await usersApi.getUserList(body);
      return resp.data as unknown as IGetUserListResp;
    },
    staleTime: 0,
    retry: 3,
  });
} 