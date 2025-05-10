import { useQuery } from '@tanstack/react-query';
import type { IGetBannerListResp } from '@/apis/banner';
import Banners from '@/apis/banner';
import axiosInstance from '@/libs/axiosInstance';

const bannersApi = new Banners(axiosInstance);

interface UseBannersOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
  all?: boolean;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export function useBanners({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  sortBy,
  order = 'ASC',
}: UseBannersOptions = {}) {
  return useQuery<
    IGetBannerListResp,
    Error,
    IGetBannerListResp,
    readonly [string, number, number, string, boolean, string?, string?]
  >({
    queryKey: ['banners', page, take, searchTerm, all, sortBy, order] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
      };

      if (searchTerm) {
        body.searchTerm = searchTerm;
      }

      const resp = await bannersApi.getBannerList(body);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}
