import { useQuery } from '@tanstack/react-query';

import type { IContactUsSchema } from '@/apis/contactUs';
import axiosInstance from '@/libs/axiosInstance';
import ContactUs from '@/apis/contactUs';

const contactUsApi = new ContactUs(axiosInstance);

export function useContactUs(id?: string) {
  return useQuery<IContactUsSchema, Error, IContactUsSchema, readonly [string, string | undefined]>({
    queryKey: ['contact-us', id] as const,
    queryFn: async () => {
      if (!id) {
        throw new Error('No contact-us ID provided');
      }
      const resp = await contactUsApi.getContactUsById(id);
      return resp.data.data;
    },
    enabled: Boolean(id),
  });
}
