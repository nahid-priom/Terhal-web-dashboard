import { useQuery } from '@tanstack/react-query';

import Requests from '@/apis/request';
import axiosInstance from '@/libs/axiosInstance';

const requestsService = new Requests(axiosInstance);

export function useResponse(id: string) {
  return useQuery({
    queryKey: ['response', id],
    queryFn: async () => {
      const resp = await requestsService.getResponses(id);
      return resp.data.data;
    },
    enabled: !!id,
  });
}
