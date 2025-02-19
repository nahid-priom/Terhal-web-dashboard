import { useMutation, useQueryClient } from '@tanstack/react-query';

import Messages from '@/apis/message';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const messagesService = new Messages(axiosInstance);

export function useRemoveGroupMessage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id: string): Promise<void> => {
      await messagesService.removeGroupMessage(id);
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: 'Group Message removed successfully.',
      });
      queryClient.invalidateQueries({ queryKey: ['messageByGroupId'] });
    },
  });
}
