import { useEffect, useState } from 'react';

import type { IAirline } from '@/apis/airlines';
import Airlines from '@/apis/airlines';
import axiosInstance from '@/libs/axiosInstance';

export function useAirlines() {
  const [airlines, setAirlines] = useState<IAirline[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const airline = new Airlines(axiosInstance);

  const getAirlines = async () => {
    setLoading(true);
    try {
      const response = await airline.getAirlinesList(); // Adjust the endpoint as needed
      setAirlines(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAirlines();
  }, []);

  return { airlines, loading, getAirlines };
}
