import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/hooks/common/use-toast';
import { getAllAppContent, updateTermsAndConditions, UpdateTermsPayload } from '@/utils/updateTermsConditions';
import { useQuery } from '@tanstack/react-query';


export function useUpdateTerms() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: updateTermsAndConditions,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-content'] });

      toast({
        description: 'Terms & Conditions updated successfully',
      });
    },

    onError: (error: any) => {
      toast({
        variant: 'error',
        description: error?.message || 'Failed to update terms',
      });
    },
  });
}
export function useAppContent() {
  return useQuery({
    queryKey: ['app-content'],
    queryFn: () => getAllAppContent(),
    staleTime: 1000 * 60 * 5,
  });
}