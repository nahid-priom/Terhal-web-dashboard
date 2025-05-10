import { useQuery } from '@tanstack/react-query';

import Banners, { IBannerSchema } from '@/apis/banner';
import axiosInstance from '@/libs/axiosInstance';

const bannersApi = new Banners(axiosInstance);

export function useBanner(id?: string) {
  return useQuery<IBannerSchema, Error, IBannerSchema, readonly [string, string | undefined]>({
    queryKey: ['banner', id] as const,
    queryFn: async () => {
      if (!id) {
        throw new Error('No banner ID provided');
      }
      const resp = await bannersApi.getBannerById(id);
      return resp.data.data;
    },
    enabled: Boolean(id),
  });
}
