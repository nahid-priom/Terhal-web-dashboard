import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateCategory, ICreateCategoryResp } from '@/apis/categories';
import Categories from '@/apis/categories';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const categoriesApi = new Categories(axiosInstance);

export function useCreateCategory() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICreateCategoryResp, Error, ICreateCategory>({
    mutationFn: async (data: ICreateCategory): Promise<ICreateCategoryResp> => {
      const response = await categoriesApi.createCategory(data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}
