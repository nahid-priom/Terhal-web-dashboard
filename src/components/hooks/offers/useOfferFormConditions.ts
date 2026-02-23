import { useEffect, useRef } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { toast } from '@/components/hooks/common/use-toast';

interface UseOfferFormConditionsProps {
  form: UseFormReturn<any>;
  setSelectedHotel?: (hotel: any) => void;
  setSelectedDepartureFlight?: (flight: any) => void;
  setSelectedReturnFlight?: (flight: any) => void;
  setSearchedHotels?: (hotels: any[]) => void;
  setHotelSelectionReset?: (reset: boolean) => void;
  searchIdRef?: React.MutableRefObject<string | null>;
}

export const useOfferFormConditions = ({
  form,
  setSelectedHotel,
  setSelectedDepartureFlight,
  setSelectedReturnFlight,
  setSearchedHotels,
  setHotelSelectionReset,
  searchIdRef,
}: UseOfferFormConditionsProps) => {
  const previousValuesRef = useRef({
    fromCode: '',
    toCode: '',
    offerType: '',
    startDate: null as any,
    endDate: null as any,
  });

  const initialLoadRef = useRef(true);

  // guards ضد التكرار
  const lastHandledToCodeRef = useRef<string>('');
  const lastHandledFromCodeRef = useRef<string>('');
  const lastHandledDatesKeyRef = useRef<string>('');
  const lastHandledOfferTypeRef = useRef<string>('');

  // ✅ watching values (ثابت)
  const fromCityWatch = form.watch('fromCode');
  const toCityWatch = form.watch('toCode');
  const startDateWatch = form.watch('startDate');
  const endDateWatch = form.watch('endDate');
  const offerTypeWatch = form.watch('offerType');
  const hotelCityWatch = form.watch('hotelCity');

  const lastHandledHotelCityRef = useRef<string>('');

  useEffect(() => {
    // init مرة واحدة
    if (initialLoadRef.current) {
      initialLoadRef.current = false;

      previousValuesRef.current = {
        fromCode: fromCityWatch || '',
        toCode: toCityWatch || '',
        offerType: offerTypeWatch || '',
        startDate: startDateWatch ?? null,
        endDate: endDateWatch ?? null,
      };

      lastHandledToCodeRef.current = previousValuesRef.current.toCode || '';
      lastHandledFromCodeRef.current = previousValuesRef.current.fromCode || '';
      lastHandledOfferTypeRef.current = previousValuesRef.current.offerType || '';
      lastHandledHotelCityRef.current = (form.getValues('hotelCity') as string) || '';

      const startK = startDateWatch ? new Date(startDateWatch as any).getTime() : '';
      const endK = endDateWatch ? new Date(endDateWatch as any).getTime() : '';
      lastHandledDatesKeyRef.current = `${startK}-${endK}`;
      return;
    }

    const fromCodeCurrent = fromCityWatch || '';
    const toCodeCurrent = toCityWatch || '';
    const offerTypeCurrent = offerTypeWatch || '';
    const startDateCurrent = startDateWatch ?? null;
    const endDateCurrent = endDateWatch ?? null;

    const fromCodePrevious = previousValuesRef.current.fromCode;
    const toCodePrevious = previousValuesRef.current.toCode;
    const startDatePrevious = previousValuesRef.current.startDate;
    const endDatePrevious = previousValuesRef.current.endDate;

    const startDateChanged =
      startDatePrevious &&
      startDateCurrent &&
      (startDateCurrent instanceof Date && startDatePrevious instanceof Date
        ? startDateCurrent.getTime() !== startDatePrevious.getTime()
        : startDateCurrent !== startDatePrevious);

    const endDateChanged =
      endDatePrevious &&
      endDateCurrent &&
      (endDateCurrent instanceof Date && endDatePrevious instanceof Date
        ? endDateCurrent.getTime() !== endDatePrevious.getTime()
        : endDateCurrent !== endDatePrevious);

    // =========================
    // TO changed
    // =========================
    if (toCodePrevious && toCodePrevious !== toCodeCurrent && toCodeCurrent) {
      if (lastHandledToCodeRef.current !== toCodeCurrent) {
        lastHandledToCodeRef.current = toCodeCurrent;

        if (offerTypeCurrent === 'hotelOnly') {
          const hasHotel = form.getValues('servicesIncluded.hotel')?.data;
          if (hasHotel) {
            toast({
              variant: 'error',
              duration: 2000,
              description:
                'Destination changed. Please verify if the selected hotel is still available for the new destination.',
            });
          }
        } else if (offerTypeCurrent === 'fullPackage') {
          const currentFlights = Array.isArray(form.getValues('servicesIncluded.flights'))
            ? form.getValues('servicesIncluded.flights')
            : [];
          const hasFlights = currentFlights.length > 0;
          const hasHotel = form.getValues('servicesIncluded.hotel')?.data;

          if (hasFlights) {
            form.setValue('servicesIncluded.flights', []);
            setSelectedDepartureFlight?.(null);
            setSelectedReturnFlight?.(null);
          }

          if (hasHotel) {
            form.setValue('servicesIncluded.hotel', {
              data: undefined,
              room: undefined,
            });
            setSelectedHotel?.(null);
            setSearchedHotels?.([]);
            setHotelSelectionReset?.(true);
            if (searchIdRef) searchIdRef.current = null;
          }

          if (hasFlights || hasHotel) {
            toast({
              variant: 'error',
              duration: 2000,
              description: 'To City changed! Please select new flights and hotel for your stay.',
            });
          }
        } else if (offerTypeCurrent === 'flightOnly') {
          const currentFlights = Array.isArray(form.getValues('servicesIncluded.flights'))
            ? form.getValues('servicesIncluded.flights')
            : [];
          const hasFlights = currentFlights.length > 0;

          if (hasFlights) {
            form.setValue('servicesIncluded.flights', []);
            setSelectedDepartureFlight?.(null);
            setSelectedReturnFlight?.(null);
            toast({ variant: 'error', duration: 2000, description: 'To City changed, all flights removed!' });
          }
        }
      }
    }

    // =========================
    // FROM changed (flights only/fullPackage)
    // =========================
    if (
      fromCodePrevious &&
      fromCodePrevious !== fromCodeCurrent &&
      fromCodeCurrent &&
      (offerTypeCurrent === 'flightOnly' || offerTypeCurrent === 'fullPackage')
    ) {
      if (lastHandledFromCodeRef.current !== fromCodeCurrent) {
        lastHandledFromCodeRef.current = fromCodeCurrent;

        const currentFlights = Array.isArray(form.getValues('servicesIncluded.flights'))
          ? form.getValues('servicesIncluded.flights')
          : [];
        const hasFlights = currentFlights.length > 0;

        if (hasFlights) {
          form.setValue('servicesIncluded.flights', []);
          setSelectedDepartureFlight?.(null);
          setSelectedReturnFlight?.(null);
          toast({ variant: 'error', duration: 2000, description: 'From City changed, all flights removed!' });
        }
      }
    }

    // =========================
    // Dates changed
    // =========================
    const startKey = startDateCurrent ? new Date(startDateCurrent as any).getTime() : '';
    const endKey = endDateCurrent ? new Date(endDateCurrent as any).getTime() : '';
    const datesKey = `${startKey}-${endKey}`;

    if ((startDateChanged || endDateChanged) && datesKey !== lastHandledDatesKeyRef.current) {
      lastHandledDatesKeyRef.current = datesKey;

      if (offerTypeCurrent === 'fullPackage') {
        const currentHotel = form.getValues('servicesIncluded.hotel.data');
        if (currentHotel) {
          form.setValue('servicesIncluded.hotel', {
            data: undefined,
            room: undefined,
          });
          setSelectedHotel?.(null);
          setSearchedHotels?.([]);
          setHotelSelectionReset?.(true);
          if (searchIdRef) searchIdRef.current = null;
          toast({ variant: 'error', duration: 2000, description: 'Dates changed! Please select a new hotel.' });
        }
      }

      if (offerTypeCurrent === 'hotelOnly') {
        const currentHotel = form.getValues('servicesIncluded.hotel.data');
        if (currentHotel) {
          toast({
            variant: 'error',
            duration: 2000,
            description:
              'Dates changed! Please verify if the selected hotel is still available for the new dates.',
          });
        }
      }

      if (offerTypeCurrent === 'flightOnly' || offerTypeCurrent === 'fullPackage') {
        const currentFlights = Array.isArray(form.getValues('servicesIncluded.flights'))
          ? form.getValues('servicesIncluded.flights')
          : [];
        const hasDepartureFlight = currentFlights.some((f: any) => f.flightType === 'departure');
        const hasReturnFlight = currentFlights.some(
          (f: any) => f.flightType === 'return' || f.flightType === 'inbound'
        );

        if (startDateChanged && !endDateChanged) {
          if (hasDepartureFlight) {
            const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'departure');
            form.setValue('servicesIncluded.flights', updatedFlights);
            setSelectedDepartureFlight?.(null);
            toast({ variant: 'error', duration: 2000, description: 'Start date changed, departure flight removed!' });
          }
        } else if (!startDateChanged && endDateChanged) {
          if (hasReturnFlight) {
            const updatedFlights = currentFlights.filter(
              (f: any) => f.flightType !== 'inbound' && f.flightType !== 'return'
            );
            form.setValue('servicesIncluded.flights', updatedFlights);
            setSelectedReturnFlight?.(null);
            toast({ variant: 'error', duration: 2000, description: 'End date changed, return flight removed!' });
          }
        } else if (startDateChanged && endDateChanged) {
          if (hasDepartureFlight || hasReturnFlight) {
            form.setValue('servicesIncluded.flights', []);
            setSelectedDepartureFlight?.(null);
            setSelectedReturnFlight?.(null);
            toast({ variant: 'error', duration: 2000, description: 'Start and End dates changed, all flights removed!' });
          }
        }
      }
    }

    // =========================
    // Hotel city changed → clear dependent hotel state immediately (SSOT, no stale data)
    // =========================
    const hotelCityCurrent = (hotelCityWatch as string) || '';
    const hotelCityPrevious = lastHandledHotelCityRef.current;
    if (hotelCityPrevious !== hotelCityCurrent) {
      lastHandledHotelCityRef.current = hotelCityCurrent;
      if (hotelCityPrevious !== '' || hotelCityCurrent !== '') {
        form.setValue('servicesIncluded.hotel', {
          data: undefined,
          room: undefined,
          roomAvailability: undefined,
        }, { shouldDirty: true, shouldTouch: true });
        setSelectedHotel?.(null);
        setSearchedHotels?.([]);
        setHotelSelectionReset?.(true);
        if (searchIdRef) searchIdRef.current = null;
        toast({
          variant: 'error',
          duration: 2000,
          description: 'Hotel city changed. Please select a hotel in the selected city.',
        });
      }
    }

    previousValuesRef.current = {
      fromCode: fromCodeCurrent,
      toCode: toCodeCurrent,
      offerType: offerTypeCurrent,
      startDate: startDateCurrent,
      endDate: endDateCurrent,
    };
  }, [fromCityWatch, toCityWatch, startDateWatch, endDateWatch, offerTypeWatch, hotelCityWatch, form, setSelectedHotel, setSelectedDepartureFlight, setSelectedReturnFlight, setSearchedHotels, setHotelSelectionReset, searchIdRef]);

  useEffect(() => {
    return () => {
      initialLoadRef.current = true;
      previousValuesRef.current = {
        fromCode: '',
        toCode: '',
        offerType: '',
        startDate: null,
        endDate: null,
      };
      lastHandledToCodeRef.current = '';
      lastHandledFromCodeRef.current = '';
      lastHandledDatesKeyRef.current = '';
      lastHandledOfferTypeRef.current = '';
      lastHandledHotelCityRef.current = '';
    };
  }, []);

  const validateBeforeSubmit = () => {
    const offerType = form.getValues('offerType');
    const roundTrip = form.getValues('roundTrip');
    const servicesIncluded = form.getValues('servicesIncluded') || { hotel: { data: null }, flights: [] };
    const hotel = servicesIncluded?.hotel?.data;
    const flights = Array.isArray(servicesIncluded.flights) ? servicesIncluded.flights : [];
    const departureFlight = flights.find((f: any) => f.flightType === 'departure');
    const returnFlight = flights.find((f: any) => f && (f.flightType === 'inbound' || f.flightType === 'return'));

    if (offerType === 'hotelOnly') {
      if (!hotel) {
        toast({ variant: 'error', description: 'Hotel is required for hotel-only offers' });
        return false;
      }
      if (flights && flights.length > 0) {
        form.setValue('servicesIncluded.flights', []);
        setSelectedDepartureFlight?.(null);
        setSelectedReturnFlight?.(null);
        return false;
      }
    }

    if (offerType === 'flightOnly') {
      if (!flights.length || !flights[0]) {
        toast({ variant: 'error', description: 'At least one flight is required for flight-only offers' });
        return false;
      }
      if (!departureFlight) {
        toast({ variant: 'error', description: 'Departure flight is required for flight-only offers' });
        return false;
      }
      if (roundTrip && !returnFlight) {
        toast({ variant: 'error', description: 'Return flight is required for round trip offers' });
        return false;
      }
      if (hotel) {
        toast({ variant: 'error', description: 'Flight-only offers should not include hotel data' });
        return false;
      }
    }

    if (offerType === 'fullPackage') {
      if (!hotel) {
        toast({ variant: 'error', description: 'Hotel is required for full package offers' });
        return false;
      }
      if (!flights.length || !flights[0]) {
        toast({ variant: 'error', description: 'At least one flight is required for full package offers' });
        return false;
      }
      if (!departureFlight) {
        toast({ variant: 'error', description: 'Departure flight is required for full package offers' });
        return false;
      }
      if (roundTrip && !returnFlight) {
        toast({ variant: 'error', description: 'Return flight is required for round trip offers' });
        return false;
      }
    }

    return true;
  };

  return { validateBeforeSubmit };
};
