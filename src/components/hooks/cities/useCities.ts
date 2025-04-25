import { useCallback, useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export function useCities() {
  const [cities, setCities] = useState<Record<string, ICity[]>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({ from: false, to: false });
  const [activeRequests] = useState(new Set<string>()); // Track active requests to avoid duplicates
  const city = new Cities(axiosInstance);

  const getCities = useCallback(async (key: string, search?: string) => {
    // Create a unique key for this request to avoid duplicate searches
    const requestKey = `${key}:${search || ''}`;
    
    // Skip if this exact request is already in progress
    if (activeRequests.has(requestKey)) {
      console.log(`[useCities] Skipping duplicate request for ${key} with search: ${search || 'empty'}`);
      return;
    }
    
    try {
      activeRequests.add(requestKey);
      setLoading(prev => ({ ...prev, [key]: true }));
      
      console.log(`[useCities] Fetching cities for ${key} with search: ${search || 'empty'}`);
      const response = await city.getCityList(search ? `search=${search}` : '');
      const extractedCities = extractData<ICity[]>(response);
      
      console.log(`[useCities] Loaded ${extractedCities.length} cities for ${key}`);
      
      // Use functional state update to avoid stale state issues
      setCities(prev => {
        // If we have existing cities for this key and we're searching, merge the results
        // to avoid replacing cities that might be needed
        if (prev[key] && search) {
          // Create a map of existing cities by id to avoid duplicates
          const existingCitiesMap = new Map(prev[key].map(c => [c.id, c]));
          
          // Add new cities if they don't already exist
          extractedCities.forEach(city => {
            if (!existingCitiesMap.has(city.id)) {
              existingCitiesMap.set(city.id, city);
            }
          });
          
          // Convert map back to array
          return { ...prev, [key]: Array.from(existingCitiesMap.values()) };
        }
        
        // If no previous cities or not searching, just replace
        return { ...prev, [key]: extractedCities };
      });
    }
    catch (error) {
      console.error(`Failed to fetch cities for ${key}:`, error);
      // Keep previous cities on error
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
