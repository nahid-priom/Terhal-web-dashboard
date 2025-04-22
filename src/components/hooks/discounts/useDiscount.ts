import { useQuery } from '@tanstack/react-query';

import axiosInstance from '@/libs/axiosInstance';
import Discounts, { IDiscountSchema } from '@/apis/discount';

const discountsService = new Discounts(axiosInstance);

export function useDiscount(id: string) {
  return useQuery<IDiscountSchema, Error, IDiscountSchema, readonly [string, string]>({
    queryKey: ['discount', id],
    queryFn: async () => {
      const resp = await discountsService.getDetail(id);
      return resp.data.data;
    },
    enabled: !!id,
  });
}
