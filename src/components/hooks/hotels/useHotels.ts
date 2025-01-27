import { useQuery } from '@tanstack/react-query';

import type { IHotel } from '@/apis/hotel';
import Hotels from '@/apis/hotel';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

const hotel = new Hotels(axiosInstance);

export function useHotels(city: string) {
  const query = useQuery({
    queryKey: ['hotels', city],
    queryFn: async () => {
      const response = await hotel.getHotelByCity(city);
      return extractData<IHotel[]>(response);
    },
    enabled: !!city,
  });

  return query;
}
