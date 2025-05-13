import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';
import { useQuery } from '@tanstack/react-query';
import { formatDateToLocalISOString } from "@/utils/dateUtils";

const statistics = new Statistics(axiosInstance);

interface UseUserLoginTimeParams {
  startDate?: string;
  endDate?: string;
  userId?: string;
  searchQuery?: string;
}

interface UserLoginData {
  userId: string;
  username: string;
  email: string;
  loginTime: string;
  duration: string;
  device: string;
  ipAddress: string;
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

export function useUserLoginTime({ startDate, endDate, userId, searchQuery }: UseUserLoginTimeParams = {}) {
  const defaultDates = getCurrentMonthDates();
  const finalStartDate = startDate || defaultDates.startDate;
  const finalEndDate = endDate || defaultDates.endDate;

  const {
    data: userLoginTime,
    isLoading: loading,
    isError,
    error,
    refetch: getUserLoginTime,
  } = useQuery({
    queryKey: ['userLoginTime', finalStartDate, finalEndDate, userId, searchQuery],
    queryFn: async () => {
      // Pass searchQuery as search parameter
      const response = await statistics.getUserLogins(userId, finalStartDate, finalEndDate, searchQuery);
      
      // Transform the data for chart if needed
      // This assumes the API returns the data in the ChartDataModel format
      // If not, we transform it here
      if (!response.data.chartData) {
        // If the API doesn't return data in the expected format, transform it
        const rawData = response.data.rawData || response.data || [];
        
        // Group login counts by date
        const loginsByDate = rawData.reduce((acc: {[key: string]: number}, login: UserLoginData) => {
          const date = new Date(login.loginTime).toLocaleDateString();
          acc[date] = (acc[date] || 0) + 1;
          return acc;
        }, {});

        // Sort dates
        const sortedDates = Object.keys(loginsByDate).sort((a, b) => {
          return new Date(a).getTime() - new Date(b).getTime();
        });

        // Create chart data
        const chartData = {
          labels: sortedDates,
          datasets: [
            {
              label: "Login Count",
              data: sortedDates.map(date => loginsByDate[date]),
              backgroundColor: "rgba(99, 102, 241, 0.2)",
              borderColor: "rgb(99, 102, 241)",
              tension: 0.3
            }
          ]
        };

        return {
          chartData,
          rawData
        };
      }
      
      // If the API already returns data in the expected format, use it directly
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    userLoginTime,
    loading,
    isError,
    error,
    getUserLoginTime,
  };
} 