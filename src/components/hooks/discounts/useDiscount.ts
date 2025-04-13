import { useQuery } from '@tanstack/react-query';

import axiosInstance from '@/libs/axiosInstance';
import Discounts, { ICreateDiscountResp } from '@/apis/discount';

const discountsService = new Discounts(axiosInstance);

export function useDiscount(id: string) {
  return useQuery<ICreateDiscountResp, Error, ICreateDiscountResp, readonly [string, string]>({
    queryKey: ['discount', id],
    queryFn: async () => {
      const resp = await discountsService.getDetail(id);
      return resp.data;
    },
    enabled: !!id,
  });
}
