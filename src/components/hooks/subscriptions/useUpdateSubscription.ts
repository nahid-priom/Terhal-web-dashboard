import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Subscriptions from '@/apis/subscription';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useUpdateSubscription() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: ({ id }: { id: any }) =>
      subscriptionService.updateSubscription(id),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['updateSubscription'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });
}
