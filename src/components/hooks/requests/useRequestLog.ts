import { useQuery } from '@tanstack/react-query';

import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';

const statisticsService = new Statistics(axiosInstance);

interface IRequestLog {
  totalRequests: number;
  paidRequests: number;
  paidOfferInvoices: number;
}

export function useRequestLog(id: any) {
  return useQuery<IRequestLog, Error, IRequestLog, readonly [string, string]>({
    queryKey: ['requestLog', id],
    queryFn: async () => {
      const resp = await statisticsService.getUser(id);
      return resp.data || { totalRequests: 0, paidRequests: 0, paidOfferInvoices: 0 };
    },
    enabled: !!id,
  });
}
