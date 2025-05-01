import { useMutation, useQueryClient } from '@tanstack/react-query';

import Hotels from '@/apis/hotel';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';
import { useToast } from '@/components/hooks/common/use-toast';

const hotelService = new Hotels(axiosInstance);

export interface HotelSearchBookingParams {
  // Add appropriate type parameters here based on your requirements
  // This is a placeholder, replace with actual fields needed
  [key: string]: any;
}

export function useHotelSearchBooking() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: HotelSearchBookingParams) => {
      const response = await hotelService.searchBooking(data);
      return extractData(response);
    },
    onSuccess: () => {
      // Invalidate relevant queries that might need refreshing after this mutation
      queryClient.invalidateQueries({ queryKey: ['hotelsBooking'] });
    },
    onError: (error: any) => {
      // Skip showing toast for 404 errors
      if (error.response && error.response.status === 404) {
        console.error('Hotel search returned 404:', error);
        return;
      }
      
      // Show toast for other errors
      console.error('Error searching for hotels:', error);
      toast({
        variant: 'error',
        description: error.response?.data?.message || error.message || 'Error searching for hotels ---',
      });
    },
  });
} 