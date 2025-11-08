import { useQuery } from '@tanstack/react-query';
import Countries, { type ICountry } from '@/apis/countries';
import axiosInstance from '@/libs/axiosInstance';

const countriesApi = new Countries(axiosInstance);

export function useCountriesList() {
  return useQuery<ICountry[], Error>({
    queryKey: ['countries', 'all'],
    queryFn: async () => {
      const resp = await countriesApi.getCountriesList({ all: true });
      const body = resp.data as any;
      if (Array.isArray(body)) return body as ICountry[];
      if (Array.isArray(body?.data)) return body.data as ICountry[];
      return body as ICountry[];
    },
    staleTime: 1000 * 60 * 30,
    retry: 3,
  });
}
