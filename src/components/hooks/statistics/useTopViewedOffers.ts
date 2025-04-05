import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';

const statistics = new Statistics(axiosInstance);

export function useTopViewedOffers() {
  const {
    data: topViewedOffers,
    isLoading: loading,
    isError,
    error,
    refetch: getTopViewedOffers,
  } = useQuery({
    queryKey: ['topViewedOffers'],
    queryFn: async () => {
      const response = await statistics.getTopViewedOffers();
      return response.data;
    },
  });

  return {
    topViewedOffers,
    loading,
    isError,
    error,
    getTopViewedOffers,
  };
} 