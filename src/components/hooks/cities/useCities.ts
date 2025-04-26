import { useCallback, useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export function useCities() {
  const [cities, setCities] = useState<Record<string, ICity[]>>({from: [], to: []});
  const [loading, setLoading] = useState<Record<string, boolean>>({ from: false, to: false });
  const [activeRequests] = useState(new Set<string>()); // Track active requests to avoid duplicates
  const city = new Cities(axiosInstance);

  const getCities = useCallback(async (key: string, search?: string, keepCity?: ICity) => {
    // Create a unique key for this request to avoid duplicate searches
    const requestKey = `${key}:${search || ''}`;
    
    // Skip if this exact request is already in progress
    if (activeRequests.has(requestKey)) {
      return;
    }
    
    try {
      activeRequests.add(requestKey);
      setLoading(prev => ({ ...prev, [key]: true }));
      
      const response = await city.getCityList(search ? `search=${search}` : '');
      let extractedCities = extractData<ICity[]>(response);
      
      // If keepCity is provided, ensure it's the first item in the list
      if (keepCity) {
        // Remove the keepCity if it exists in the list to avoid duplicates
        extractedCities = extractedCities.filter(city => city.id !== keepCity.id);
        // Add keepCity as the first item
        extractedCities = [keepCity, ...extractedCities];
      }
      
      // Update only the specified key while preserving other keys' data
      if(key === 'both'){
        setCities(prev => ({
          ...prev,
          from: extractedCities,
          to: extractedCities
        }));
      } else {
        setCities(prev => ({
          ...prev,
          [key]: extractedCities
        }));
      }
    }
    finally {
      activeRequests.delete(requestKey);
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  }, []);

  return {
    cities,
    loading,
    getCities,
  };
}
