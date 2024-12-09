import { useState } from 'react';

import type { IAirline } from '@/apis/airlines';
import Airlines from '@/apis/airlines';
import axiosInstance from '@/libs/axiosInstance';

export function useAirlines() {
  const [airlines, setAirlines] = useState<Record<string, IAirline[]>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const airline = new Airlines(axiosInstance);

  const getAirlines = async (key: string, search?: string) => {
    setLoading(true);
    try {
      const response = await airline.getAirlinesList(search ? `search=${search}` : '');
      setAirlines(prev => ({ ...prev, [key]: response.data }));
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
