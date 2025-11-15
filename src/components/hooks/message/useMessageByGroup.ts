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
  userId?: string;
}) {
  const body: IGetMessageListProps = {
    pagination: { page: params.page || 1, take: params.take || 10 },
    // sort: { sortBy: 'createdAt', order: 'ASC' as const },
    searchTerm: params.searchTerm || '',
    // filters: params.groupId ? [{ field: 'groupId', operation: 'equal', value: params.groupId }] : [],
  };

  return useQuery({
    queryKey: ['messageByGroupId', params.groupId, params.page, params.userId], // ✅ Include `page`
    queryFn: () => messagesService.getMessageListByGroupId(params.groupId!, body, params.userId).then(res => res?.data),
    enabled: !!params?.groupId,
    placeholderData: (prevData: any) => prevData ?? { length: 0, data: [], meta: { total: 0, page: 1, take: 15 } }, // ✅ Fix missing `params`
  });
}
