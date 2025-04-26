import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';

const statistics = new Statistics(axiosInstance);

interface UseTopDestinationCitiesParams {
  startDate?: string;
  endDate?: string;
}

const getCurrentMonthDates = () => {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  return {
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0]
  };
};

export function useTopDestinationCities({ startDate, endDate }: UseTopDestinationCitiesParams = {}) {
  const defaultDates = getCurrentMonthDates();
  const finalStartDate = startDate || defaultDates.startDate;
  const finalEndDate = endDate || defaultDates.endDate;

  const {
    data,
    isLoading: loading,
    isError,
    error,
    refetch: getTopDestinationCitiesData,
  } = useQuery({
    queryKey: ['topDestinationCities', finalStartDate, finalEndDate],
    queryFn: async () => {
      const response = await statistics.getTopDestinationCities(finalStartDate, finalEndDate);
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  return {
    data,
    loading,
    isError,
    error,
    getTopDestinationCitiesData,
  };
} 