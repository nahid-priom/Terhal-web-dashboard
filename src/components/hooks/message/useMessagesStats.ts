import { useQuery } from '@tanstack/react-query';

import Messages from '@/apis/message';
import axiosInstance from '@/libs/axiosInstance';

const messagesService = new Messages(axiosInstance);

export function useMessagesStats() {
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
      return (response.data);
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    messageStats,
    loading,
    isError,
    error,
    getMessageStats,
  };
}
