import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/libs/axiosInstance';
import Statistics from '@/apis/statistics';

const statistics = new Statistics(axiosInstance);

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await statistics.getDashboard();
      return response.data;
    },
  });
} 