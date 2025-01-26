import type { ICreateResult } from '@hookform/resolvers/vest';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateOfferResp } from '@/apis/offers';
import Requests from '@/apis/request';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const requestsService = new Requests(axiosInstance);

export function useCreateRequest() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICreateOfferResp, Error, ICreateResult>({
    mutationFn: async (data: ICreateResult): Promise<ICreateOfferResp> => {
      const response = await requestsService.create(data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      queryClient.invalidateQueries({ queryKey: ['request'] });
    },
  });
}
