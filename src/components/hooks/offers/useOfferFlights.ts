import { useCallback, useState } from 'react';

interface UseOfferFlightsProps {
  form: any;
  getFlights: (params: string) => Promise<void>;
  getReturnFlights: (params: string) => Promise<void>;
  addFlight: any;
  updateFlight: any;
  toast: (options: { variant: string; description: string }) => void;
}

export function useOfferFlights({
  form,
  getFlights,
  getReturnFlights,
  addFlight,
  updateFlight,
  toast,
}: UseOfferFlightsProps) {
  const [selectedDepartureFlight, setSelectedDepartureFlight] = useState<any>(null);
  const [selectedReturnFlight, setSelectedReturnFlight] = useState<any>(null);

  const searchFlights = useCallback(async (type: 'departure' | 'inbound') => {
    try {
      const from = form.getValues('fromCode');
      const to = form.getValues('toCode');
      const date = form.getValues(type === 'departure' ? 'startDate' : 'endDate');

      if (!from || !to || !date) {
        toast({ variant: 'error', description: 'Missing fields' });
        return;
      }

      const params = new URLSearchParams({
        originLocationCode: type === 'departure' ? from : to,
        destinationLocationCode: type === 'departure' ? to : from,
        departureDate: date,
        adults: '1',
      });

      type === 'departure'
        ? await getFlights(params.toString())
        : await getReturnFlights(params.toString());
    } catch {
      toast({ variant: 'error', description: 'Flight search failed' });
    }
  }, []);

  return {
    selectedDepartureFlight,
    selectedReturnFlight,
    setSelectedDepartureFlight,
    setSelectedReturnFlight,
    searchFlights,
  };
}
