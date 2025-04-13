import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Subscriptions from '@/apis/subscription';
import { toast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useApproveSubscription() {
  const queryClient = useQueryClient();
  const t = useTranslations('translations');

  const updateApproveSubscription = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      subscriptionService.updatePaidSubscription(id),
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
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

  return { updateApproveSubscription };
}
