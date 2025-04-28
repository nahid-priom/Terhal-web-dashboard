import { useMutation, useQueryClient } from '@tanstack/react-query';

import Hotels from '@/apis/hotel';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

const hotelService = new Hotels(axiosInstance);

export interface HotelSearchBookingParams {
  // Add appropriate type parameters here based on your requirements
  // This is a placeholder, replace with actual fields needed
  [key: string]: any;
}

export function useHotelSearchBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: HotelSearchBookingParams) => {
      const response = await hotelService.searchBooking(data);
      return extractData(response);
    },
    onSuccess: () => {
      // Invalidate relevant queries that might need refreshing after this mutation
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
    },
  });
} 