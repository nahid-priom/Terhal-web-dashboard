import { useQuery } from '@tanstack/react-query';

import type { IRequestSchema } from '@/apis/request';
import Requests from '@/apis/request';
import axiosInstance from '@/libs/axiosInstance';

const requestsService = new Requests(axiosInstance);

export function useRequest(id: string) {
  return useQuery<IRequestSchema, Error, IRequestSchema, readonly [string, string]>({
    queryKey: ['request', id],
    queryFn: async () => {
      const resp = await requestsService.getDetail(id);
      return resp.data.data;
    },
    enabled: !!id,
  });
}
