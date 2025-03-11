import { useQuery } from '@tanstack/react-query';

import Offers, { type IOfferDetail } from '@/apis/offers';
import axiosInstance from '@/libs/axiosInstance';

const offersService = new Offers(axiosInstance);

export function useOffer(id: string) {
  return useQuery<IOfferDetail, Error, IOfferDetail, readonly [string, string]>({
    queryKey: ['offer', id],
    queryFn: async () => {
      const resp = await offersService.getDetail(id);
      return resp.data.data;
    },
    enabled: !!id,
  });
}
