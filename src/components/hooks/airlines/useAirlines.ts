import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import AirlinesApi, { type IAirline, type IAirlineListPayload } from '@/apis/airlines';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const airlinesApi = new AirlinesApi(axiosInstance);

export function useAirlines(params: {
  page?: number;
  take?: number;
  searchTerm?: string;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}) {
  const { page = 1, take = 10, searchTerm = '', sortBy, order = 'ASC' } = params || {};

  return useQuery({
    queryKey: ['airlines', page, take, searchTerm, sortBy, order] as const,
    queryFn: async () => {
      const payload: IAirlineListPayload = {
        pagination: { page, take },
        filters: [],
        sort: sortBy ? { sortBy, order } : undefined,
        searchTerm: searchTerm || undefined,
      };

      const resp = await airlinesApi.getList(payload);
      return resp.data;
    },
    staleTime: 0,
    retry: 3,
  });
}

export function useUpdateAirline() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<IAirline> }) => {
      const resp = await airlinesApi.update(id, data);
      return resp.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['airlines'] });
    },
    onError: (error: any) => {
      toast({ variant: 'error', description: error?.message});
    },
  });
}

export function useUpdateAirlineLogo() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const resp = await airlinesApi.updateLogo(id, formData);
      return resp.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['airlines'] });
    },
    onError: (error: any) => {
      toast({ variant: 'error', description: error?.message});
    },
  });
}


