import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ICreateSubscription, ICreateSubscriptionResp } from '@/apis/subscription';
import Subscriptions from '@/apis/subscription';
import axiosInstance from '@/libs/axiosInstance';

const subscriptionService = new Subscriptions(axiosInstance);

export function useCreateSubscription(userId: string) {
  const queryClient = useQueryClient();

  return useMutation<ICreateSubscriptionResp, Error, ICreateSubscription>({
    mutationFn: async (data: ICreateSubscription): Promise<ICreateSubscriptionResp> => {
      const response = await subscriptionService.createSubscription(data, userId);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['createSubscription'] });
    },
  });
}
