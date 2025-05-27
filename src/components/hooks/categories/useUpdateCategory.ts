import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';
import { ICreateCategory } from '@/apis/categories';
import Categories from '@/apis/categories';

const categoriesApi = new Categories(axiosInstance);

interface UpdateCategoryArgs {
  id: string;
  data: Partial<ICreateCategory>;
}

export function useUpdateCategory() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  const updateCategory = useMutation<void, Error, UpdateCategoryArgs>({
    mutationFn: async ({ id, data }: UpdateCategoryArgs): Promise<void> => {
      await categoriesApi.updateCategory(id, data);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['category'] });
    },
  });

  return {
    updateCategory,
  };
}
