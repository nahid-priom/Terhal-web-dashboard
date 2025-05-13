import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Banners from '@/apis/banner';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const bannersApi = new Banners(axiosInstance);

export function useRemoveBanner() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id: string): Promise<void> => {
        await bannersApi.removeBanner(id);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_removed'),
      });
      queryClient.invalidateQueries({ queryKey: ['banners'] });
    },
  });
}
