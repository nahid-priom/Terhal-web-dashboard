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
      const response = await flight.getFlightsList(params, { timeout: 240000 });
      const extractedFlights = extractData<IFlight[]>(response);
      setFlights(extractedFlights ?? []);
    } catch (error: unknown) {
      const err = error as { response?: { status?: number; data?: { message?: string; errors?: string[] | Record<string, unknown> } } };
      const status = err?.response?.status;
      const data = err?.response?.data;
      let message: string;
      if (status === 400) {
        message =
          (typeof data?.message === "string" ? data.message : null)
          ?? (Array.isArray(data?.errors) ? data.errors.join(", ") : null)
          ?? "No flights found for this search. Try different dates or routes.";
      } else {
        message =
          (typeof data?.message === "string" ? data.message : null)
          ?? (Array.isArray(data?.errors) ? (data.errors as string[]).join(", ") : null)
          ?? "Failed to fetch flights. Please try again later.";
      }
      toast({ variant: "error", description: message });
      setFlights([]);
    } finally {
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
    catch {
      toast({ variant: "error", description: "Failed to update flight. Please try again." });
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
    catch {
      toast({ variant: "error", description: "Failed to add flight. Please try again." });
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
      setReturnFlights(extractedFlights ?? []);
    } catch (error: unknown) {
      const err = error as { response?: { status?: number; data?: { message?: string; errors?: string[] | Record<string, unknown> } } };
      const status = err?.response?.status;
      const data = err?.response?.data;
      let message: string;
      if (status === 400) {
        message =
          (typeof data?.message === "string" ? data.message : null)
          ?? (Array.isArray(data?.errors) ? data.errors.join(", ") : null)
          ?? "No flights found for return. Try different dates or routes.";
      } else {
        message =
          (typeof data?.message === "string" ? data.message : null)
          ?? (Array.isArray(data?.errors) ? (data.errors as string[]).join(", ") : null)
          ?? "Failed to fetch return flights. Please try again.";
      }
      toast({ variant: "error", description: message });
      setReturnFlights([]);
    } finally {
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
