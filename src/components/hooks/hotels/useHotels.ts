import { useEffect, useState } from 'react';
import axiosInstance from '@/libs/axiosInstance';
import Hotels, {IHotel} from "@/apis/hotel";

export function useHotels() {
  const [hotels, setHotels] = useState<IHotel[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const hotel = new Hotels(axiosInstance);

  const getHotels = async () => {
    setLoading(true);
    try {
      const response = await hotel.getHotelsList(); // Adjust the endpoint as needed
      setHotels(response.data);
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
