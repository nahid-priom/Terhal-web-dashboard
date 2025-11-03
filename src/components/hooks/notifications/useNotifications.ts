import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import axiosInstance from '@/libs/axiosInstance';
import Notifications, { IGetNotificationListResp } from '@/apis/notifications';

const notificationsApi = new Notifications(axiosInstance);

interface UseNotificationsOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
  all?: boolean;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export function useNotifications({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  sortBy,
  order = 'ASC',
}: UseNotificationsOptions = {}) {
  return useQuery<
    IGetNotificationListResp,
    Error,
    IGetNotificationListResp,
    readonly [string, number, number, string, boolean, string?, string?]
  >({
    queryKey: ['notifications', page, take, searchTerm, all, sortBy, order] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
      };

      if (searchTerm) {
        body.searchTerm = searchTerm;
      }

      const resp = await notificationsApi.getNotificationsList(body);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}

export function useNotificationsDropDown(take: number = 10) {
  return useInfiniteQuery({
    queryKey: ['notifications'],
    queryFn: ({ pageParam = 1 }) =>
      notificationsApi
        .getNotificationsList({
          pagination: { page: pageParam, take },
        })
        .then((res) => res.data),

    getNextPageParam: (lastPage) => {
      const { page, pageCount } = lastPage.meta;

      // Stop fetching when we reach the last page
      if (page >= pageCount) return undefined;
      return page + 1;
    },

    initialPageParam: 1,
  });
}
