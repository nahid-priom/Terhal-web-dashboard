// src/components/hooks/cities/useCity.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Cities, { type ICity, type ICreateCityPayload, type ICityResp } from '@/apis/cities';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

const citiesApi = new Cities(axiosInstance);

export function useCitiesList(search?: string) {
  return useQuery<ICity[], Error>({
    queryKey: ['cities', search],
    queryFn: async () => {
      const resp = await citiesApi.getCityList(search);
      return extractData<ICity[]>(resp);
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
