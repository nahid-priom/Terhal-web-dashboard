import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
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
  const queryClient = useQueryClient();

  const query = useInfiniteQuery({
    queryKey: ['notifications-dropdown', take],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        const res = await notificationsApi.getNotificationsList({
          pagination: { page: pageParam, take },
        });
        return res?.data;
      } catch (e) {
        return {
          meta: { page: 1, hasNextPage: false },
          items: [],
        };
      }
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage || !lastPage?.meta) return undefined;
      const { page, hasNextPage } = lastPage.meta;
      return hasNextPage ? page + 1 : undefined;
    },
    initialPageParam: 1,
  });

  // helper to refresh all pages
  const refetchAll = async () => {
    await queryClient.invalidateQueries({queryKey: ['notifications-dropdown', take]});
  };

  return {
    ...query,
    refetchAll, // استخدمي ده بدل refetch في socket handler
  };
}
