import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { IGetUnseenCount } from '@/apis/notifications';
import Notifications from '@/apis/notifications';
import axiosInstance from '@/libs/axiosInstance';

const notificationsApi = new Notifications(axiosInstance);

export function useNotificationsCount() {
    const queryClient = useQueryClient();

  const {
    data: notificationsCount,
    isLoading: loading,
    isError,
    error,
    refetch: getNotificationsCount,
  } = useQuery<IGetUnseenCount>({
    queryKey: ['unseenNotificationsCount'],
    queryFn: async () => {
      const response = await notificationsApi.getUnseenCount();
      queryClient.setQueryData(['unseenNotificationsCount'], response.data);
      // Invalidate notifications query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      return response.data;
    },
    staleTime: 0,
    retry: 3,
  });

  return {
    notificationsCount,
    loading,
    isError,
    error,
    getNotificationsCount,
  };
}
