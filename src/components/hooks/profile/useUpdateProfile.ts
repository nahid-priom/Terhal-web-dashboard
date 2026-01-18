import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import type { ICreateUser } from '@/apis/users';
import Users from '@/apis/users';
import axiosInstance from '@/libs/axiosInstance';

import { useToast } from '../common/use-toast';

const usersApi = new Users(axiosInstance);

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<ICreateUser> }) => {
      const response = await usersApi.updateUser(id, data);
      return response.data;
    },
    onSuccess: (updatedData, { id }) => {
      // Optimistically update both the user data and agency data in the cache
      queryClient.setQueryData(['me'], (oldData: any) => ({
        ...oldData,
        data: { ...oldData?.data, ...updatedData }
      }));
      
      queryClient.setQueryData(['agency', id], (oldData: any) => ({
        ...oldData,
        ...updatedData
      }));

      // Invalidate and refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['agency', id] });

      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
    },
    onError: (error: any) => {
      console.error('Profile update error:', error);
       const backendMessage = error?.response?.data?.message || error?.response?.data?.errors
            const description = Array.isArray(backendMessage) ? backendMessage.join(', ') : backendMessage || 'Failed to update agency details.';
      toast({
        variant: 'error',
        description: description,
      });
    },
  });
};

export const useUpdateAgencyStatus = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = useTranslations('translations');

  return useMutation({
    mutationFn: async ({
      id,
      isOnline,
    }: {
      id: string;
      isOnline: boolean;
    }) => {
      const response = await usersApi.updateAgencyStatus(id, {
        isOnline,
      });
      return response.data;
    },

    onSuccess: (updatedData, { id }) => {
      // Update agency cache
      queryClient.setQueryData(['agency', id], (oldData: any) => ({
        ...oldData,
        ...updatedData,
      }));

      // Update logged-in user cache if needed
      queryClient.setQueryData(['me'], (oldData: any) => ({
        ...oldData,
        data: {
          ...oldData?.data,
          ...updatedData,
        },
      }));

      // Ensure consistency
      queryClient.invalidateQueries({ queryKey: ['agency', id] });
      queryClient.invalidateQueries({ queryKey: ['me'] });

      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });
    },

    onError: (error: any) => {
      console.error('Update agency status error:', error);

      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.errors;

      const description = Array.isArray(backendMessage)
        ? backendMessage.join(', ')
        : backendMessage || 'Failed to update agency status.';

      toast({
        variant: 'error',
        description,
      });
    },
  });
};
