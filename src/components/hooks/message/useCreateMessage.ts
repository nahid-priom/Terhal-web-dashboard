import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateMessage, ICreateMessageResp } from '@/apis/message';
import Messages from '@/apis/message';
import { useToast } from '@/components/hooks/common/use-toast';
import axiosInstance from '@/libs/axiosInstance';

const messagesService = new Messages(axiosInstance);

export function useCreateMessage() {
  const { toast } = useToast();
  const t = useTranslations('translations');
  const queryClient = useQueryClient();

  return useMutation<ICreateMessageResp, Error, ICreateMessage>({
    mutationFn: async (data: ICreateMessage): Promise<ICreateMessageResp> => {
      const response = await messagesService.createMessage(data);
      return response.data;
    },
    onSuccess: () => {
      toast({
        variant: 'success',
        description: t('common.message.item_created'),
      });
      queryClient.invalidateQueries({ queryKey: ['createMessages'] });
    },
  });
}
