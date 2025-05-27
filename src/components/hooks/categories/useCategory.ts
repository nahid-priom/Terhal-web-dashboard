import { useQuery } from '@tanstack/react-query';

import Categories, { ICategory } from '@/apis/categories';
import axiosInstance from '@/libs/axiosInstance';

const categoriesApi = new Categories(axiosInstance);

export function useCategory(id?: string) {
  return useQuery<ICategory, Error, ICategory, readonly [string, string | undefined]>({
    queryKey: ['category', id] as const,
    queryFn: async () => {
      if (!id) {
        throw new Error('No category ID provided');
      }
      const resp = await categoriesApi.getCategoryById(id);
      return resp.data.data;
    },
    enabled: Boolean(id),
  });
}
