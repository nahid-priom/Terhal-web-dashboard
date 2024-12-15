import { useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

export function useCities() {
  const [cities, setCities] = useState<Record<string, ICity[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const city = new Cities(axiosInstance);

  const getCities = async (key: string, search?: string) => {
    setLoading(true);
    try {
      const response = await city.getCityList(search ? `search=${search}` : '');

      // Use the extractData utility to safely extract the nested data
      const extractedCities = extractData<ICity[]>(response);

      setCities(prev => ({ ...prev, [key]: extractedCities }));
    }
    catch (error) {
      console.error(`Failed to fetch cities for ${key}:`, error);
    }
    finally {
      setLoading(false);
    }
  };

  return {
    cities,
    loading,
    getCities,
  };
}
