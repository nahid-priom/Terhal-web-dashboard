import { useEffect, useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';

export function useCities() {
  const [cities, setCities] = useState<ICity[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const city = new Cities(axiosInstance);

  const getCities = async (search?: string) => {
    setLoading(true);
    try {
      const response = await city.getCityList(search ? `search=${search}` : '');
      setCities(response.data);
    }
    catch (error) {
      console.error('Failed to fetch cities:', error);
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCities(); // Initial load without search
  }, []);

  return { cities, loading, getCities };
}
