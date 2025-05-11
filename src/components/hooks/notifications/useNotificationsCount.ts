import { useQuery } from '@tanstack/react-query';

import type { IGetUnseenCount } from '@/apis/notifications';
import Notifications from '@/apis/notifications';
import axiosInstance from '@/libs/axiosInstance';

const notificationsApi = new Notifications(axiosInstance);

export function useNotificationsCount() {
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
