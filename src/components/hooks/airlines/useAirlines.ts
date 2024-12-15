import { useState } from 'react';

import type { IAirline } from '@/apis/airlines';
import Airlines from '@/apis/airlines';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

export function useAirlines() {
  const [airlines, setAirlines] = useState<Record<string, IAirline[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const airline = new Airlines(axiosInstance);

  const getAirlines = async (key: string, search?: string) => {
    setLoading(true);
    try {
      const response = await airline.getAirlinesList(search ? `search=${search}` : '');

      // Use the extractData utility to safely extract the nested data
      const extractedAirlines = extractData<IAirline[]>(response);

      setAirlines(prev => ({ ...prev, [key]: extractedAirlines }));
    }
    catch (error) {
      console.error(`Failed to fetch airlines for ${key}:`, error);
    }
    finally {
      setLoading(false);
    }
  };

  return {
    airlines,
    loading,
    getAirlines,
  };
}
