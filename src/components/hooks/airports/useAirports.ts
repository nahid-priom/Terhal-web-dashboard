import { useState } from 'react';

import type { IAirport } from '@/apis/airports';
import Airports from '@/apis/airports';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

export function useAirports() {
  const [airports, setAirports] = useState<Record<string, IAirport[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const airport = new Airports(axiosInstance);

  const getAirports = async (key: string, search?: string) => {
    setLoading(true);
    try {
      const response = await airport.getAirportsList(search ? `search=${search}` : '');

      // Use the extractData utility to safely extract the nested data
      const extractedAirports = extractData<IAirport[]>(response);

      setAirports(prev => ({ ...prev, [key]: extractedAirports }));
    }
    catch (error) {
      console.error(`Failed to fetch airports for ${key}:`, error);
    }
    finally {
      setLoading(false);
    }
  };

  return {
    loading,
    airports,
    getAirports,
  };
}
