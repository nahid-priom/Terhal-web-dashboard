import { useState } from 'react';

import type { IHotel } from '@/apis/hotel';
import Hotels from '@/apis/hotel';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export function useHotels() {
  const [hotels, setHotels] = useState<IHotel[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const hotel = new Hotels(axiosInstance);

  const getHotelsByCity = async (params: string) => {
    setLoading(true);
    try {
      const response = await hotel.getHotelByCity(params);
      console.log('API Response:', response);
      const extractedHotels = extractData<IHotel[]>(response);
      console.log('Extracted Hotels:', extractedHotels);
      setHotels(extractedHotels); // Update state
    }
    catch (error) {
      console.error('Failed to fetch hotels:', error);
    }
    finally {
      setLoading(false);
    }
  };

  return { hotels, loading, getHotelsByCity };
}
