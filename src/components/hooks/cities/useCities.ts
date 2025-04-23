import { useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export function useCities() {
  const [cities, setCities] = useState<Record<string, ICity[]>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({ from: false, to: false });
  const city = new Cities(axiosInstance);

  const getCities = async (key: string, search?: string) => {
    setLoading(prev => ({ ...prev, [key]: true }));
    try {
      const response = await city.getCityList(search ? `search=${search}` : '');
      const extractedCities = extractData<ICity[]>(response);
      
      setCities(prev => ({ ...prev, [key]: extractedCities }));
    }
    catch (error) {
      console.error(`Failed to fetch cities for ${key}:`, error);
      // Keep previous cities on error
      setCities(prev => ({ ...prev }));
    }
    finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  return {
    cities,
    loading,
    getCities,
  };
}
