import { useState } from 'react';

import type { IFlight } from '@/apis/flights';
import Flights from '@/apis/flights';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export function useFlights() {
  const [flights, setFlights] = useState<IFlight[]>([]);
  const [returnFlights, setReturnFlights] = useState<IFlight[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const flight = new Flights(axiosInstance);

  const getFlights = async (params: string) => {
    setLoading(true);
    try {
      // Create a timeout promise that rejects after 5 minutes (300000ms)
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error('Flight search timeout - please try again'));
        }, 300000); // 5 minutes timeout
      });

      // Race between the API call and timeout
      const response = await Promise.race([
        flight.getFlightsList(params),
        timeoutPromise
      ]) as any;
      
      const extractedFlights = extractData<IFlight[]>(response);
      setFlights(extractedFlights);
    }
    catch (error) {
      console.error(`Failed to fetch flights:`, error);
      setFlights([]);
    }
    finally {
      setLoading(false);
    }
  };

  const updateFlight = async (id: string, data: any) => {
    setLoading(true);
    try {
      const response = await flight.updateFlight(id, data);
      const extractedFlights = extractData<IFlight[]>(response);
      setFlights(extractedFlights);
    }
    catch (error) {
      console.error(`Failed to fetch airports for :`, error);
    }
    finally {
      setLoading(false);
    }
  };

  const addFlight = async (data: any) => {
    setLoading(true);
    try {
      const response = await flight.addFlight(data);
      const extractedFlights = extractData<IFlight>(response);
      return extractedFlights;
    }
    catch (error) {
      console.error(`Failed to fetch airports for :`, error);
      return null;
    }
    finally {
      setLoading(false);
    }
  };

  const getReturnFlights = async (params: string) => {
    setLoading(true);
    try {
      // Create a timeout promise that rejects after 5 minutes (300000ms)
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error('Flight search timeout - please try again'));
        }, 300000); // 5 minutes timeout
      });

      // Race between the API call and timeout
      const response = await Promise.race([
        flight.getFlightsList(params),
        timeoutPromise
      ]) as any;
      
      const extractedFlights = extractData<IFlight[]>(response);
      setReturnFlights(extractedFlights);
    }
    catch (error) {
      console.error(`Failed to fetch return flights:`, error);
    }
    finally {
      setLoading(false);
    }
  };
  return {
    loading,
    flights,
    getFlights,
    returnFlights,
    getReturnFlights,
    updateFlight,
    addFlight,
  };
}
