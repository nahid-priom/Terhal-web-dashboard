import { useQuery } from '@tanstack/react-query';

import type { IGetMessageListProps } from '@/apis/message';
import Messages from '@/apis/message';
import axiosInstance from '@/libs/axiosInstance';

const messagesService = new Messages(axiosInstance);

export function useMessageByGroup(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  groupId?: string;
}) {
  const body: IGetMessageListProps = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    // sort: { sortBy: 'createdAt', order: 'ASC' as const },
    searchTerm: params.searchTerm || '',
    // filters: params.groupId ? [{ field: 'groupId', operation: 'equal', value: params.groupId }] : [],
  };

  return useQuery({
    queryKey: ['messageByGroupId', params.groupId],
    queryFn: () => messagesService.getMessageListByGroupId(params.groupId!, body).then(res => res.data),
    enabled: !!params.groupId,
  });
}
