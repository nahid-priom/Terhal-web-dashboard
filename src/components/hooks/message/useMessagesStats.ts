import { useQuery } from '@tanstack/react-query';

import Messages from '@/apis/message';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

const messagesService = new Messages(axiosInstance);

export function useMessagesStats(role: string | null) {
  const {
    data: messageStats = {},
    isLoading: loading,
    isError,
    error,
    refetch: getMessageStats,
  } = useQuery({
    queryKey: ['messagesStats'],
    queryFn: async () => {
      const response = await messagesService.getMessage();
      return extractData<any>(response);
    },
    staleTime: 1000 * 60 * 5,
    enabled: role === 'agency',
  });

  return {
    messageStats,
    loading,
    isError,
    error,
    getMessageStats,
  };
}
