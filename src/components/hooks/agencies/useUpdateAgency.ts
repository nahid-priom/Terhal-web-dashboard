import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateUser } from '@/apis/users';
import Users from '@/apis/users';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

interface UpdateAgencyArgs {
  id: string;
  data: Partial<ICreateUser>;
}

export function useUpdateAgency() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<void, Error, UpdateAgencyArgs>({
    mutationFn: async ({ id, data }: UpdateAgencyArgs): Promise<void> => {
      await usersApi.updateAgency(id, data);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
      // Invalidate the 'agencies' query to refresh data
      queryClient.invalidateQueries({ queryKey: ['agencies'] });
    },
    // onError: (error: Error) => {
    //   handleReactQueryError(error, toast, t('common.message.error_occurred'));
    // },
  });
}
