import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';

const statistics = new Statistics(axiosInstance);

export function useCompletedResponses(range: string) {
  const {
    data: completedResponses,
    isLoading: loading,
    isError,
    error,
    refetch: getCompletedResponses,
  } = useQuery({
    queryKey: ['completedResponses', range],
    queryFn: async () => {
      const response = await statistics.getCompletedResponses(range);
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  return {
    completedResponses,
    loading,
    isError,
    error,
    getCompletedResponses,
  };
} 