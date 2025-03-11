import { useQuery } from '@tanstack/react-query';

import Messages from '@/apis/message';
import axiosInstance from '@/libs/axiosInstance';

const messagesService = new Messages(axiosInstance);

export function useMessages(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  status?: string;
}) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    filters: [],
  };

  return useQuery({
    queryKey: ['Messages', body, params.status],
    queryFn: () => messagesService.getMessageList(body, params.status).then(res => res.data),
  });
}
