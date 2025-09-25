// src/components/hooks/cities/useCity.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Cities, { type ICreateCityPayload, type ICityResp, type IGetCityListResp } from '@/apis/cities';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const citiesApi = new Cities(axiosInstance);

interface UseCitiesOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
  all?: boolean;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export function useCitiesList({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  sortBy,
  order = 'ASC',
}: UseCitiesOptions = {}) {
  return useQuery<
    IGetCityListResp,
    Error,
    IGetCityListResp,
    readonly [string, number, number, string, boolean, string?, string?]
  >({
    queryKey: ['cities', page, take, searchTerm, all, sortBy, order] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
      };

      // Always fetch only active cities
      body.filters.push({ field: 'isActive', operation: 'equal', value: true });

      if (searchTerm) {
        body.searchTerm = searchTerm;
      }

      const resp = await citiesApi.getCitiesList(body);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}

export function useCity(id?: string) {
  return useQuery<ICityResp, Error, ICityResp, readonly [string, string | undefined]>({
    queryKey: ['city', id],
    queryFn: async () => {
      if (!id) throw new Error('City id is required');
      const resp = await citiesApi.getCityById(id);
      return resp.data;
    },
    enabled: Boolean(id),
  });
}

export function useCreateCity() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICityResp, Error, ICreateCityPayload>({
    mutationFn: async (payload: ICreateCityPayload) => {
      const resp = await citiesApi.createCity(payload);
      return resp.data;
    },
    onSuccess: () => {
      toast({ variant: 'success', description: t('common.message.item_created') });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });
}

export function useUpdateCity() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  const updateCity = useMutation<ICityResp, Error, { id: string; data: Partial<ICreateCityPayload> }>({
    mutationFn: async ({ id, data }) => {
      const resp = await citiesApi.updateCity(id, data);
      return resp.data;
    },
    onSuccess: () => {
      toast({ variant: 'success', description: t('common.message.item_updated') });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      queryClient.invalidateQueries({ queryKey: ['city'] });
    },
  });

  const deleteCity = useMutation<{ message: string }, Error, string>({
    mutationFn: async (id: string) => {
      const resp = await citiesApi.deleteCity(id);
      return resp.data;
    },
    onSuccess: () => {
      toast({ variant: 'success', description: t('common.message.item_removed') });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });

  return { updateCity, deleteCity };
}
