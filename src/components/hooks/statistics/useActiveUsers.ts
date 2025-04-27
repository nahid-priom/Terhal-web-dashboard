import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';
import { formatDateToLocalISOString } from "@/utils/dateUtils";

const statistics = new Statistics(axiosInstance);

interface UseActiveUsersParams {
  startDate?: string;
  endDate?: string;
}

const getCurrentMonthDates = () => {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  return {
    startDate: formatDateToLocalISOString(startDate),
    endDate: formatDateToLocalISOString(endDate)
  };
};

export function useActiveUsers({ startDate, endDate }: UseActiveUsersParams = {}) {
  const defaultDates = getCurrentMonthDates();
  const finalStartDate = startDate || defaultDates.startDate;
  const finalEndDate = endDate || defaultDates.endDate;

  console.log(finalStartDate, finalEndDate);
  const {
    data: activeUsers,
    isLoading: loading,
    isError,
    error,
    refetch: getActiveUsers,
  } = useQuery({
    queryKey: ['activeUsers', finalStartDate, finalEndDate],
    queryFn: async () => {
      const response = await statistics.getActiveUsers(finalStartDate, finalEndDate);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    activeUsers,
    loading,
    isError,
    error,
    getActiveUsers,
  };
}