import { useQuery } from '@tanstack/react-query';

import Messages from '@/apis/message';
import axiosInstance from '@/libs/axiosInstance';

const messagesService = new Messages(axiosInstance);

export function useMessages(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  status?: string;
  userId?: string;
}) {
  const body: any = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    filters: [],
  };

  console.log("params", params);
  if (params.userId) {
    body.filters.push({ field: 'userId', operation: 'equal', value: params.userId });
  }

  return useQuery({
    queryKey: ['Messages', body, params.status, params.userId],
    queryFn: () => messagesService.getMessageList(body, params.status, params.userId).then(res => res?.data),
  });
}
