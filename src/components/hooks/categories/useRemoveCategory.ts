import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';
import Categories from '@/apis/categories';

const categoriesApi = new Categories(axiosInstance);

export function useRemoveCategory() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id: string): Promise<void> => {
        await categoriesApi.deleteCategory(id);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_removed'),
      });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
