import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';

const statistics = new Statistics(axiosInstance);

interface OffersPerTimeframeProps {
  startDate?: string;
  endDate?: string;
  timeframe?: "hour" | "day" | "week" | "month";
  agencyId?: string;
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

export function useOffersPerTimeframe({
  startDate,
  endDate,
  timeframe = "day",
  agencyId,
}: OffersPerTimeframeProps = {}) {
  const defaultDates = getCurrentMonthDates();
  const finalStartDate = startDate || defaultDates.startDate;
  const finalEndDate = endDate || defaultDates.endDate;

  const {
    data: offersData,
    isLoading: loading,
    isError,
    error,
    refetch: getOffersPerTimeframe,
  } = useQuery({
    queryKey: ['offersPerTimeframe', finalStartDate, finalEndDate, timeframe, agencyId],
    queryFn: async () => {
      const response = await statistics.getOffersPerTimeframe(finalStartDate, finalEndDate, timeframe, agencyId);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    offersData,
    loading,
    isError,
    error,
    getOffersPerTimeframe,
  };
} 