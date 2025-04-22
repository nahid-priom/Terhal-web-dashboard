import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/libs/axiosInstance';
import ContactUs from '@/apis/contactUs';

import type { IGetContactUsListResp } from '@/apis/contactUs';

const contactUsApi = new ContactUs(axiosInstance);

interface UseContactUsOptions {
  page?: number;
  take?: number;
  searchTerm?: string;
  all?: boolean;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}

export function useContactsUs({
  page = 1,
  take = 10,
  searchTerm = '',
  all = false,
  sortBy,
  order = 'ASC',
}: UseContactUsOptions = {}) {
  return useQuery<
    IGetContactUsListResp,
    Error,
    IGetContactUsListResp,
    readonly [string, number, number, string, boolean, string?, string?]
  >({
    queryKey: ['contacts-us', page, take, searchTerm, all, sortBy, order] as const,
    queryFn: async () => {
      const body: any = {
        pagination: { page, take, all },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
      };

      if (searchTerm) {
        body.searchTerm = searchTerm;
      }

    

      const resp = await contactUsApi.getContactUsList(body);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}
