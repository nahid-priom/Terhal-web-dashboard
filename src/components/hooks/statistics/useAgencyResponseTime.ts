import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';
import { formatDateToLocalISOString } from "@/utils/dateUtils";

const statistics = new Statistics(axiosInstance);

interface UseAgencyResponseTimeParams {
  startDate?: string;
  endDate?: string;
  agencyId?: string;
  requestId?: string;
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

export function useAgencyResponseTime({ 
  startDate, 
  endDate, 
  agencyId, 
  requestId 
}: UseAgencyResponseTimeParams = {}) {
  const defaultDates = getCurrentMonthDates();
  const finalStartDate = startDate || defaultDates.startDate;
  const finalEndDate = endDate || defaultDates.endDate;

  const {
    data: responseTimeData,
    isLoading: loading,
    isError,
    error,
    refetch: getResponseTimeData,
  } = useQuery({
    queryKey: ['agencyResponseTime', finalStartDate, finalEndDate, agencyId, requestId],
    queryFn: async () => {
      const response = await statistics.getAgencyResponseTime(finalStartDate, finalEndDate, agencyId, requestId);
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    responseTimeData,
    loading,
    isError,
    error,
    getResponseTimeData,
  };
} 