import { useQuery } from '@tanstack/react-query';

import type { IUserSchema } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

export function usePublicAgency(id?: string) {
  return useQuery<IUserSchema, Error, IUserSchema, readonly [string, string | undefined]>({
    queryKey: ['agency', id] as const,
    queryFn: async () => {
      if (!id) {
        throw new Error('No agency ID provided');
      }
      const resp = await usersApi.getPublicUserById(id);
      return resp.data.data;
    },
    enabled: Boolean(id),
  });
}
