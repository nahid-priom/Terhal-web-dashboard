import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';

const statistics = new Statistics(axiosInstance);

export function useOfferByStatus() {
  return useQuery({
    queryKey: ['offerByStatus'],
    queryFn: async () => {
      const response = await statistics.getOfferByStatus();
      return response.data;
    },
  });
} 