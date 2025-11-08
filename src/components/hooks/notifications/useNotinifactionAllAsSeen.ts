import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Notifications from '@/apis/notifications';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const notificationsApi = new Notifications(axiosInstance);

export function useNotificationAllAsSeen() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  const markAllAsSeen = useMutation({
    mutationFn: () => notificationsApi.markAllNotificationsAsSeen(),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      // Invalidate notifications query to refresh the list
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unseenNotificationsCount']});
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.errors?.[0] || 
                          error?.response?.data?.message || 
                          error.message;
      toast({
        variant: 'error',
        description: errorMessage,
      });
    },
  });

  return { markAllAsSeen };
}

export function useNotificationMarkAsSeen() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  const markAsSeen = useMutation({
    mutationFn: (id: string) => notificationsApi.markNotificationAsSeen(id),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });

      // Invalidate notifications-related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unseenNotificationsCount'] });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.errors?.[0] ||
        error?.response?.data?.message ||
        error.message;
      toast({
        variant: 'error',
        description: errorMessage,
      });
    },
  });

  return { markAsSeen };
}