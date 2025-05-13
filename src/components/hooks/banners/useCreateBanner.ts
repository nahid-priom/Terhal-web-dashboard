import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateBanner, ICreateBannerResp } from '@/apis/banner';
import Banners from '@/apis/banner';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const bannersApi = new Banners(axiosInstance);

export function useCreateBanner() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICreateBannerResp, Error, ICreateBanner>({
    mutationFn: async (data: ICreateBanner): Promise<ICreateBannerResp> => {
      const response = await bannersApi.createBanner(data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      queryClient.invalidateQueries({ queryKey: ['banners'] });
    },
  });
}
