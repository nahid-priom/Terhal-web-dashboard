import { useCallback, useState } from 'react';

import type { ICity } from '@/apis/cities';
import Cities from '@/apis/cities';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export interface GetCitiesOptions {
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
  const [activeRequests] = useState(new Set<string>());
  const city = new Cities(axiosInstance);

  const clearCities = useCallback((key: string) => {
    setCities((prev) => ({ ...prev, [key]: [] }));
  }, []);

  const getCities = useCallback(
    async (
      key: string,
      search?: string,
      keepCity?: ICity,
      _options?: GetCitiesOptions
    ) => {
      const requestKey = `${key}:${search || ''}`;
      if (activeRequests.has(requestKey)) return;

      try {
        activeRequests.add(requestKey);
        setLoading((prev) => ({ ...prev, [key]: true }));

        const response = await city.getCityList(search || undefined);

        let extractedCities: ICity[];
        try {
          extractedCities = extractData<ICity[]>(response);
        } catch {
          const raw = response as unknown as { data?: ICity[] };
          extractedCities = Array.isArray(raw?.data) ? raw.data : [];
        }

        if (keepCity) {
          extractedCities = extractedCities.filter((c) => c.id !== keepCity.id);
          extractedCities = [keepCity, ...extractedCities];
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
      } catch (err) {
        // loading cleared in finally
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
