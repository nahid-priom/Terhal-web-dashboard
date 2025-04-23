import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';

const statistics = new Statistics(axiosInstance);

interface OffersCountProps {
  startDate?: string;
  endDate?: string;
  timeframe?: "daily" | "weekly" | "monthly";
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

export function useOffersCount({
  startDate,
  endDate,
  timeframe = "daily",
}: OffersCountProps = {}) {
  const defaultDates = getCurrentMonthDates();
  const finalStartDate = startDate || defaultDates.startDate;
  const finalEndDate = endDate || defaultDates.endDate;

  const {
    data: offersData,
    isLoading: loading,
    isError,
    error,
    refetch: getOffersCount,
  } = useQuery({
    queryKey: ['offersCount', finalStartDate, finalEndDate, timeframe],
    queryFn: async () => {
      const response = await statistics.getOffersCount(timeframe, finalStartDate, finalEndDate);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    offersData,
    loading,
    isError,
    error,
    getOffersCount,
  };
} 