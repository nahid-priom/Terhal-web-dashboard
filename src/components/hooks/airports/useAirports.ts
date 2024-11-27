import { useEffect, useState } from 'react';

import type { IAirport } from '@/apis/airports';
import Airports from '@/apis/airports';
import axiosInstance from '@/libs/axiosInstance';

export function useAirports() {
  const [airports, setAirports] = useState<IAirport[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const airport = new Airports(axiosInstance);

  const getAirports = async () => {
    setLoading(true);
    try {
      const response = await airport.getAirportsList(); // Adjust the endpoint as needed
      setAirports(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAirports();
  }, []);

  return { airports, loading, getAirports };
}
