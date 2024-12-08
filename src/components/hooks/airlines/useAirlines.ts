import { useState } from 'react';

import type { IAirline } from '@/apis/airlines';
import Airlines from '@/apis/airlines';
import axiosInstance from '@/libs/axiosInstance';

export function useAirlines() {
  const [airlines, setAirlines] = useState<IAirline[]>([]);
  const [departureAirlines, setDepartureAirlines] = useState<IAirline[]>([]);
  const [returnAirlines, setReturnAirlines] = useState<IAirline[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const airline = new Airlines(axiosInstance);

  const getAirlines = async (search?: string) => {
    setLoading(true);
    try {
      const response = await airline.getAirlinesList(search ? `search=${search}` : ''); // Adjust the endpoint as needed
      setAirlines(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  const getDepartureAirlines = async (search?: string) => {
    setLoading(true);
    try {
      const response = await airline.getAirlinesList(search ? `search=${search}` : ''); // Adjust the endpoint as needed
      setDepartureAirlines(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  const getReturnAirlines = async (search?: string) => {
    setLoading(true);
    try {
      const response = await airline.getAirlinesList(search ? `search=${search}` : ''); // Adjust the endpoint as needed
      setReturnAirlines(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  return { airlines, loading, getAirlines, departureAirlines, getDepartureAirlines, returnAirlines, getReturnAirlines };
}
