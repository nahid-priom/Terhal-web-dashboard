import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateBanner } from '@/apis/banner';
import Banners from '@/apis/banner';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const bannersApi = new Banners(axiosInstance);

interface UpdateBannerArgs {
  id: string;
  data: Partial<ICreateBanner>;
}

export function useUpdateBanner() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  const updateBanner = useMutation<void, Error, UpdateBannerArgs>({
    mutationFn: async ({ id, data }: UpdateBannerArgs): Promise<void> => {
      await bannersApi.updateBanner(id, data);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['banners'] });
      queryClient.invalidateQueries({ queryKey: ['banner'] });
    },
  });

  const markAllAsSeen = useMutation<void, Error, void>({
    mutationFn: async (): Promise<void> => {
      await bannersApi.updateBanner('all', { seen: true });
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['banners'] });
    },
  });

  return {
    updateBanner,
    markAllAsSeen,
  };
}
