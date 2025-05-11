import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Notifications from '@/apis/notifications';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const notificationsApi = new Notifications(axiosInstance);

export function useNotificationMarkAsSeen() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');
  const { toast } = useToast();

  const markAsSeen = useMutation({
    mutationFn: (id: string) => notificationsApi.markNotificationAsSeen(id),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unseenNotificationsCount']});
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });

  return { markAsSeen };
} 