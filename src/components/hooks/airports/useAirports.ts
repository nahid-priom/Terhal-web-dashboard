import { useState } from 'react';

import type { IAirport } from '@/apis/airports';
import Airports from '@/apis/airports';
import axiosInstance from '@/libs/axiosInstance';

export function useAirports() {
  const [departureFromAirports, setDepartureFromAirports] = useState<IAirport[]>([]);
  const [departureToAirports, setDepartureToAirports] = useState<IAirport[]>([]);
  const [returnFromAirports, setReturnFromAirports] = useState<IAirport[]>([]);
  const [returnToAirports, setReturnToAirports] = useState<IAirport[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const airport = new Airports(axiosInstance);

  const getDepartureFromAirports = async (search?: string) => {
    setLoading(true);
    try {
      const response = await airport.getAirportsList(search ? `search=${search}` : ''); // Adjust the endpoint as needed
      setDepartureFromAirports(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  const getDepartureToAirports = async (search?: string) => {
    setLoading(true);
    try {
      const response = await airport.getAirportsList(search ? `search=${search}` : ''); // Adjust the endpoint as needed
      setDepartureToAirports(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  const getReturnFromAirports = async (search?: string) => {
    setLoading(true);
    try {
      const response = await airport.getAirportsList(search ? `search=${search}` : ''); // Adjust the endpoint as needed
      setReturnFromAirports(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  const getReturnToAirports = async (search?: string) => {
    setLoading(true);
    try {
      const response = await airport.getAirportsList(search ? `search=${search}` : ''); // Adjust the endpoint as needed
      setReturnToAirports(response.data);
    }
    catch (error) {
      console.error('Failed to fetch airlines:', error);
    }
    finally {
      setLoading(false);
    }
  };

  return { loading, departureFromAirports, getDepartureFromAirports, departureToAirports, getDepartureToAirports, returnFromAirports, getReturnFromAirports, returnToAirports, getReturnToAirports };
}
