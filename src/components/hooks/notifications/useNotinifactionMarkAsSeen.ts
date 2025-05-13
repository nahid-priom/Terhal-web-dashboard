import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '@/libs/axiosInstance';
import Notifications from '@/apis/notifications';
import { useToast } from '../common/use-toast';

const notificationsApi = new Notifications(axiosInstance);

export function useNotificationMarkAsSeen() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await notificationsApi.markNotificationAsSeen(notificationId);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate notifications query to refetch the list
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unseenNotificationsCount']});
      toast({
        title: 'Success',
        description: 'Notification marked as seen',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to mark notification as seen',
        variant: 'error',
      });
    },
  });
}
