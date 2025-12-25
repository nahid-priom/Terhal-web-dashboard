import { useState } from 'react';

import type { IFlight } from '@/apis/flights';
import Flights from '@/apis/flights';
import axiosInstance from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';
import { toast } from '../common/use-toast';

export function useFlights() {
  const [flights, setFlights] = useState<IFlight[]>([]);
  const [returnFlights, setReturnFlights] = useState<IFlight[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const flight = new Flights(axiosInstance);

  const getFlights = async (params: string) => {
    setLoading(true);
    try {
      // Set timeout to 4 minutes (240000ms) for flight search
      const response = await flight.getFlightsList(params, { timeout: 240000 });
      const extractedFlights = extractData<IFlight[]>(response);
      setFlights(extractedFlights);
    }
    catch (error) {
      console.error(`Failed to fetch flights:`, error);
      toast({
        variant: "error",
        description: "Failed to fetch flights.Please try again later",
      });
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

      const response = await flight.getFlightsList(params, { timeout: 240000 });
      const extractedFlights = extractData<IFlight[]>(response);
      console.log({extractedFlights})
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
