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

interface VisibilityResponse {
  countries: any[];
  meta: {
    page: number;
    take: number;
    hasNextPage: boolean;
  };
}

const fetchVisibility = async ({
  pageParam = 1,
}: {
  pageParam?: number;
}): Promise<VisibilityResponse> => {
  const res = await axiosInstance.get(
    `/admin/location/visibility?page=${pageParam}&take=10`
  );

  const countries: ICountry[] =
    res.data?.data?.map((item: any) => {
      const countryData =
        item.cities?.length > 0 ? item.cities[0].country : item;

      return {
        id: countryData.id,
        label: countryData.label,
        labelAr: countryData.labelAr,
        isVisible: item.isVisible,
        cities: (item.cities || []).map((city: any) => ({
          id: city.id,
          label: city.label,
          labelAr: city.labelAr,
          code: city.code,
          isVisible: city.isVisible,
        })),
      };
    }) || [];

  return {
    countries,
    meta: {
      page: pageParam,
      take: 10,
      hasNextPage: countries.length === 10, // safe pagination fallback
    },
  };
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
     QUERY (INFINITE)
  ========================= */

const visibilityQuery = useInfiniteQuery<VisibilityResponse, Error>({
  queryKey: ['cities-visibility'],
  queryFn: ({ pageParam = 1 }) =>
    fetchVisibility({ pageParam: pageParam as number }),
  initialPageParam: 1, //  REQUIRED in v5
  getNextPageParam: (lastPage) =>
    lastPage.meta.hasNextPage
      ? lastPage.meta.page + 1
      : undefined,
  staleTime: 1000 * 60 * 5,
});

  /* =========================
     FLATTEN COUNTRIES
  ========================= */

  const countries =
    visibilityQuery.data?.pages
      .flatMap(page => page.countries)
      .filter(country => country.cities.length > 0) ?? [];

  /* =========================
     TOGGLE COUNTRY
  ========================= */

  const toggleCountry = useMutation({
    mutationFn: async ({ id, isVisible }: { id: string; isVisible: boolean }) =>
      axiosInstance.put(`/admin/location/countries/${id}/visibility`, {
        isVisible,
      }),

    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: ['cities-visibility'] });

      queryClient.setQueryData<any>(['cities-visibility'], (old:any) => {
        if (!old) return old;

        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            countries: page.countries.map((country: any) =>
              country.id === id
                ? { ...country, isVisible: !country.isVisible }
                : country
            ),
          })),
        };
      });
    },
  });

  /* =========================
     TOGGLE CITY
  ========================= */

const toggleCity = useMutation({
  mutationFn: async ({ id, isVisible }: { id: string; isVisible: boolean }) => {
    const res = await axiosInstance.put(
      `/admin/location/cities/${id}/visibility`,
      { isVisible }
    );

    return res.data; // ✅ IMPORTANT
  },

  onSuccess: (data, variables) => {
    const updatedCity = data.data; //  depends on your API shape

    //  Update city details cache using returned city
    queryClient.setQueryData(["city", variables.id], (old: any) => {
      if (!old) return old;

      return {
        ...old,
        data: updatedCity,
      };
    });

    // (optional) also refresh cities list if needed
    queryClient.invalidateQueries({ queryKey: ["cities"] });
  },

  onMutate: async ({ id }) => {
    await queryClient.cancelQueries({ queryKey: ["cities-visibility"] });

    queryClient.setQueryData<any>(["cities-visibility"], (old: any) => {
      if (!old) return old;

      return {
        ...old,
        pages: old.pages.map((page: any) => ({
          ...page,
          countries: page.countries.map((country: any) => ({
            ...country,
            cities: country.cities.map((city: any) =>
              city.id === id
                ? { ...city, isVisible: !city.isVisible }
                : city
            ),
          })),
        })),
      };
    });
  },
});


  return {
    countries,
    toggleCountry,
    toggleCity,
    isLoading: visibilityQuery.isLoading,
    fetchNextPage: visibilityQuery.fetchNextPage,
    refetch: visibilityQuery.refetch,
    hasNextPage: visibilityQuery.hasNextPage,
    isFetchingNextPage: visibilityQuery.isFetchingNextPage,
  };
}
