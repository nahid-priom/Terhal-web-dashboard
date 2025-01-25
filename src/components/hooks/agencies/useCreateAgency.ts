import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateUser, ICreateUserResp } from '@/apis/users';
import Users from '@/apis/users';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

export function useCreateAgency() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICreateUserResp, Error, ICreateUser>({
    mutationFn: async (data: ICreateUser): Promise<ICreateUserResp> => {
      const response = await usersApi.createUser(data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      // Invalidate agencies list to refetch data
      queryClient.invalidateQueries({ queryKey: ['agencies'] });
    },
  });
}
