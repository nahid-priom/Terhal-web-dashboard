import { useCallback, useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export interface GetCitiesOptions {
  /** For hotelCity: only apply result if current destination still matches (avoids stale response) */
  requestId?: string;
  getCurrentDestination?: () => string;
}

export function useCities() {
  const [cities, setCities] = useState<Record<string, ICity[]>>({
    from: [],
    to: [],
    hotelCity: [],
  });
  const [loading, setLoading] = useState<Record<string, boolean>>({
    from: false,
    to: false,
    hotelCity: false,
  });
  const [activeRequests] = useState(new Set<string>()); // Track active requests to avoid duplicates
  const city = new Cities(axiosInstance);

  const clearCities = useCallback((key: string) => {
    setCities((prev) => ({ ...prev, [key]: [] }));
  }, []);

  const getCities = useCallback(
    async (
      key: string,
      search?: string,
      keepCity?: ICity,
      options?: GetCitiesOptions
    ) => {
      const requestKey = `${key}:${search || ''}`;

      if (activeRequests.has(requestKey)) {
        return;
      }

      const requestId = options?.requestId;
      const getCurrentDestination = options?.getCurrentDestination;

      try {
        activeRequests.add(requestKey);
        setLoading((prev) => ({ ...prev, [key]: true }));

        const response = await city.getCityList(search || undefined);
        let extractedCities = extractData<ICity[]>(response);

        if (keepCity) {
          extractedCities = extractedCities.filter((c) => c.id !== keepCity.id);
          extractedCities = [keepCity, ...extractedCities];
        }

        // For hotelCity: avoid applying stale response when destination changed during request
        if (
          key === 'hotelCity' &&
          requestId != null &&
          getCurrentDestination &&
          getCurrentDestination() !== requestId
        ) {
          return;
        }

        if (key === 'both') {
          setCities((prev) => ({
            ...prev,
            from: extractedCities,
            to: extractedCities,
          }));
        } else {
          setCities((prev) => ({
            ...prev,
            [key]: extractedCities,
          }));
        }
      } finally {
        activeRequests.delete(requestKey);
        setLoading((prev) => ({ ...prev, [key]: false }));
      }
    },
    []
  );

  return {
    cities: cities || [],
    loading,
    getCities,
    clearCities,
  };
}
