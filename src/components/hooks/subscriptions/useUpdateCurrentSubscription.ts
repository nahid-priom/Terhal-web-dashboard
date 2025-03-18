import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Subscriptions, { ICreateSubscription } from '@/apis/subscription';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useUpdateCurrentSubscription() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  const updateSubscription = useMutation({
    mutationFn: ({ id, payload }: { id: string, payload: ICreateSubscription }) =>
      subscriptionService.updateCurrentSubscription(id, payload),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.response?.data?.message || error.message,
      });
    },
  });

  return { updateSubscription };
}
