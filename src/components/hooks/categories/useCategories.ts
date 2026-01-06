import { useQuery } from '@tanstack/react-query';

import type { ICategory } from '@/apis/categories';
import Categories from '@/apis/categories';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface UpdateVisibilityPayload {
  id: string;
  isVisible: boolean;
}
const category = new Categories(axiosInstance);

export function useCategories() {
  const {
    data: categories = [],
    isLoading: loading,
    isError,
    error,
    refetch: getCategories,
  } = useQuery({
    queryKey: ['categories'], // Unique query key
    queryFn: async () => {
      const response = await category.getCategoryList();
      return extractData<ICategory[]>(response);
    },
    staleTime: 1000 * 60 * 5,
  });

  return {
    categories,
    loading,
    isError,
    error,
    getCategories,
  };
}
export function useUpdateCategoryVisibility() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, isVisible }: UpdateVisibilityPayload) => {
      const response = await axiosInstance.patch(
        `/categories/${id}/visibility`,
        { isVisible }
      );
      return response.data;
    },
    onSuccess: () => {
      // Refresh categories list after update
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
}