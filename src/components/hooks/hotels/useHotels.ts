import { useEffect, useState } from 'react';

import type { IHotel } from '@/apis/hotel';
import Hotels from '@/apis/hotel';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export function useHotels() {
  const [hotels, setHotels] = useState<IHotel[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const hotel = new Hotels(axiosInstance);

  const getHotels = async () => {
    setLoading(true);
    try {
      const response = await hotel.getHotelsList();
      const extractedHotels = extractData<IHotel[]>(response);
      setHotels(extractedHotels);
    }
    catch (error) {
      console.error('Failed to fetch hotels:', error);
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getHotels();
  }, []);

  return { hotels, loading, getHotels };
}
