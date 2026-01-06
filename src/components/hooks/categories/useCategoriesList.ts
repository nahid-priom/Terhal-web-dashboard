import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/libs/axiosInstance';
import Categories, { IGetCategoryListResp } from '@/apis/categories';

const categoriesApi = new Categories(axiosInstance);

interface UseCategoriesOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
  isVisible?: string;
  all?: boolean;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export function useCategoriesList({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  isVisible = '',
  sortBy,
  order = 'ASC',
}: UseCategoriesOptions = {}) {
  return useQuery<
    IGetCategoryListResp,
    Error,
    IGetCategoryListResp,
    readonly [string, number, number, string, boolean, string?, string?]
  >({
    queryKey: ['categories', page, take, searchTerm, all, sortBy, order] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
      };

      if (searchTerm) {
        body.searchTerm = searchTerm;
      }

  if (isVisible) {
    body.filters.push({ field: 'isVisible', operation: 'equal', value: isVisible});
  }

      const resp = await categoriesApi.getCategoriesList(body);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}
