import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import Users from '@/apis/users';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const usersApi = new Users(axiosInstance);

export function useRemoveAgency() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  // UseMutation with proper generics
  return useMutation<void, Error, string>({
    mutationFn: async (id: string): Promise<void> => {
      await usersApi.removeAgency(id);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_removed'),
      });
      // Invalidate the 'agencies' query to refresh data
      queryClient.invalidateQueries({ queryKey: ['agencies'] });
    },
    // onError: (error: Error) => {
    //   handleReactQueryError(error, toast, t('common.message.error_occurred'));
    // },
  });
}
