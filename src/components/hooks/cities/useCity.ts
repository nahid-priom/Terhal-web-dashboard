// src/components/hooks/cities/useCity.ts
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
export interface ICity {
  id: string;
  label: string;
  labelAr: string;
  code: string;
  isVisible: boolean;
}

export interface ICountry {
  id: string;
  label: string;
  labelAr: string;
  code: string;
  isVisible: boolean;
  cities: ICity[];
}

interface VisibilityData {
  countries: ICountry[];
}

const fetchVisibility = async (): Promise<VisibilityData> => {
  const res = await axiosInstance.get('/admin/location/visibility');

  const countries =
    res.data?.data?.countries?.map((country: any) => {
      const countryData =
        country.cities?.length > 0 ? country.cities[0].country : country;

      return {
        ...countryData,
        cities: (country.cities || []).map((city: any) => ({
          id: city.id,
          label: city.label,
          labelAr: city.labelAr,
          code: city.code,
          isVisible: city.isVisible,
        })),
      };
    }) || [];

  return { countries };
};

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

  return { updateCity };
}

export function useCitiesVisibility() {
  const queryClient = useQueryClient();

  /* =========================
     QUERY
  ========================= */

  const visibilityQuery = useQuery<VisibilityData, Error>({
    queryKey: ['cities-visibility'],
    queryFn: fetchVisibility,
    staleTime: 1000 * 60 * 5,
  });

  /* =========================
     TOGGLE COUNTRY
  ========================= */

  const toggleCountry = useMutation({
    mutationFn: async ({
      id,
      isVisible,
    }: {
      id: string;
      isVisible: boolean;
    }) =>
      axiosInstance.put(`/admin/location/countries/${id}/visibility`, {
        isVisible,
      }),

    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ['cities-visibility'] });

      queryClient.setQueryData<VisibilityData>(['cities-visibility'], (old) => {
        if (!old) return old;

        return {
          ...old,
          countries: old.countries.map((country) =>
            country.id === id
              ? { ...country, isVisible: !country.isVisible }
              : country
          ),
        };
      });
    },
  });

  /* =========================
     TOGGLE CITY
  ========================= */

  const toggleCity = useMutation({
    mutationFn: async ({
      id,
      isVisible,
    }: {
      id: string;
      isVisible: boolean;
    }) =>
      axiosInstance.put(`/admin/location/cities/${id}/visibility`, {
        isVisible,
      }),

    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ['cities-visibility'] });

      queryClient.setQueryData<VisibilityData>(['cities-visibility'], (old) => {
        if (!old) return old;

        return {
          ...old,
          countries: old.countries.map((country) => ({
            ...country,
            cities: country.cities.map((city) =>
              city.id === id
                ? { ...city, isVisible: !city.isVisible }
                : city
            ),
          })),
        };
      });
    },
  });

  /* =========================
     DATA
  ========================= */

  const countries = visibilityQuery.data?.countries.filter(country => country.cities.length > 0) ?? [];

  return {
    ...visibilityQuery,
    countries,
    toggleCountry,
    toggleCity,
  };
}