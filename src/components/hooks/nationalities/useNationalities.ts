import { useQuery } from '@tanstack/react-query';
import type { INationality } from '@/apis/nationalities';
import Nationalities from '@/apis/nationalities';
import axiosInstance from '@/libs/axiosInstance';

const nationalitiesApi = new Nationalities(axiosInstance);

export function useNationalities() {
  return useQuery<INationality[], Error, INationality[], readonly [string]>({
    queryKey: ['nationalities'] as const,
    queryFn: async () => {
      const resp = await nationalitiesApi.getNationalitiesList();
      return resp.data;
    },
    staleTime: 1000 * 60 * 30, // 30 minutes cache since nationalities don't change often
    retry: 3,
  });
} 