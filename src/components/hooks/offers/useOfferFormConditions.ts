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

  // Previous values refs
  const previousValuesRef = useRef({
    toCode: '',
    originalToCode: '',
    offerType: '',
  });

  const previousHotelValuesRef = useRef({
    toCode: '',
    startDate: null as Date | null,
    endDate: null as Date | null,
  });

  const previousValuesRefFlight = useRef({
    fromCode: '',
    toCode: '',
    startDate: null as Date | null,
    endDate: null as Date | null,
  });

  // Watch form values
  const fromCityWatch = form?.watch('fromCode');
  const toCityWatch = form?.watch('toCode');
  const startDateWatch = form?.watch('startDate');
  const endDateWatch = form?.watch('endDate');
  const offerTypeWatch = form?.watch('offerType');

  // Handle hotel conditions
  useEffect(() => {
    const toCodeCurrent = form?.watch('toCode');
    const toCodePrevious = previousValuesRef.current.toCode;
    const offerType = form?.watch('offerType');
    // const currentHotelData = form.getValues('servicesIncluded.hotel');

    // When To city changes for hotel-related offers, clear hotel section
    if (toCodePrevious && toCodePrevious !== toCodeCurrent && toCodeCurrent &&
      (offerType === 'hotelOnly' || offerType === 'fullPackage')) {
      
      // Clear hotel data from form
      form?.setValue('servicesIncluded.hotel', {
        data: null,
        room: null
      }, {
        shouldValidate: true,
        shouldDirty: true
      });

      // Reset all hotel-related states
      setSelectedHotel?.(null);
      setSearchedHotels?.([]);
      setHotelSelectionReset?.(true);
      if (searchIdRef) {
      searchIdRef.current = null;
      }
      // Show error message
      toast({ 
        variant: 'error', 
        description: 'To City changed! Please select a new hotel for your stay.' 
      });
    }

    // Update previous values
    previousValuesRef.current = {
      ...previousValuesRef.current,
      toCode: toCodeCurrent,
      originalToCode: toCodeCurrent
    };
  }, [toCityWatch, offerTypeWatch, form, setSelectedHotel, setSearchedHotels, setHotelSelectionReset, searchIdRef, toast]);

  // Handle hotel date changes
  useEffect(() => {
    const offerType = form?.watch('offerType');
    const startDate = form?.watch('startDate');
    const endDate = form?.watch('endDate');

    const startDateChanged = startDate !== previousHotelValuesRef.current.startDate;
    const endDateChanged = endDate !== previousHotelValuesRef.current.endDate;

    if ((startDateChanged || endDateChanged) && (offerType === 'hotelOnly' || offerType === 'fullPackage')) {
      form?.setValue('servicesIncluded.hotel', {
        data: undefined,
        room: undefined
      });
      setSelectedHotel?.(null);
      setSearchedHotels?.([]);
      setHotelSelectionReset?.(true);
      if (searchIdRef) {
        searchIdRef.current = null;
      }
      toast({ variant: 'error', description: 'Dates changed! Please select a new hotel.' });
    }

    previousHotelValuesRef.current = {
      toCode: form?.watch('toCode'),
      startDate,
      endDate
    };
  }, [form?.watch('startDate'), form?.watch('endDate'), form, setSelectedHotel, setSearchedHotels, setHotelSelectionReset, searchIdRef, toast]);

  // Handle flight conditions
  useEffect(() => {
    const { fromCode, toCode, startDate, endDate } = previousValuesRefFlight.current;
    const currentFlights = form?.getValues('servicesIncluded.flights') || [];
    const hasDepartureFlight = currentFlights.some((flight: any) => flight.flightType === 'departure');
    const hasReturnFlight = currentFlights.some((flight: any) => flight.flightType === 'inbound');

    const fromChanged = fromCode !== fromCityWatch;
    const toChanged = toCode !== toCityWatch;
    const startDateChanged = startDate !== startDateWatch;
    const endDateChanged = endDate !== endDateWatch;

    if(offerTypeWatch === 'flightOnly' || offerTypeWatch === 'fullPackage') {
      if (fromChanged || toChanged) {
      form?.setValue('servicesIncluded.flights', []);
      setSelectedDepartureFlight?.(null);
      setSelectedReturnFlight?.(null);
      toast({ variant: 'error', description: 'From/To changed, all flights removed!' });
    }
    else if (startDateChanged && !endDateChanged) {
      if (hasDepartureFlight) {
        const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'departure');
        form?.setValue('servicesIncluded.flights', updatedFlights);
        setSelectedDepartureFlight?.(null);
        toast({ variant: 'error', description: 'Start date changed, departure flight removed!' });
      }
    }
    else if (!startDateChanged && endDateChanged) {
      if (hasReturnFlight) {
        const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'inbound');
        form?.setValue('servicesIncluded.flights', updatedFlights);
        setSelectedReturnFlight?.(null);
        toast({ variant: 'error', description: 'End date changed, return flight removed!' });
      }
    }
    else if (startDateChanged && endDateChanged) {
      form?.setValue('servicesIncluded.flights', []);
      setSelectedDepartureFlight?.(null);
      setSelectedReturnFlight?.(null);
      toast({ variant: 'error', description: 'Start and End dates changed, all flights removed!' });
    }
    }

    previousValuesRefFlight.current = {
      fromCode: fromCityWatch,
      toCode: toCityWatch,
      startDate: startDateWatch,
      endDate: endDateWatch,
    };
  }, [fromCityWatch, toCityWatch, startDateWatch, endDateWatch, form, setSelectedDepartureFlight, setSelectedReturnFlight, toast]);

  // Handle offer type changes
  useEffect(() => {
    const offerType = form?.watch('offerType');
    const previousOfferType = previousValuesRef.current.offerType;

    if (previousOfferType && previousOfferType !== offerType &&
      (previousOfferType === 'hotelOnly' || previousOfferType === 'fullPackage') &&
      (offerType !== 'hotelOnly' && offerType !== 'fullPackage')) {
      form?.setValue('servicesIncluded.hotel', {
        data: undefined,
        room: undefined
      });
      setSelectedHotel?.(null);
      setSearchedHotels?.([]);
      setHotelSelectionReset?.(true);
      if (searchIdRef) {
        searchIdRef.current = null;
      }
    }

    previousValuesRef.current.offerType = offerType;
  }, [form?.watch('offerType'), form, setSelectedHotel, setSearchedHotels, setHotelSelectionReset, searchIdRef]);

  // Validation before submit
  const validateBeforeSubmit = () => {
    const offerType = form?.getValues('offerType');
    const servicesIncluded = form?.getValues('servicesIncluded') || { hotel: { data: null }, flights: [] };
    const hotel = servicesIncluded?.hotel?.data;
    const flights = servicesIncluded.flights || [];

    if (offerType === 'hotelOnly') {
      if (!hotel) {
        toast({
          variant: "error",
          description: "Hotel is required for hotel-only offers",
        });
        return false;
      }

      if (flights && flights.length > 0) {
        toast({
          variant: "error",
          description: "Hotel-only offers should not include flight data",
        });
        return false;
      }
    }

    if (offerType === 'flightOnly') {
      if (!flights.length || !flights[0]) {
        toast({
          variant: "error",
          description: "At least one flight is required for flight-only offers",
        });
        return false;
      }

      if (hotel) {
        toast({
          variant: "error",
          description: "Flight-only offers should not include hotel data",
        });
        return false;
      }
    }

    if (offerType === 'fullPackage') {
      if (!hotel) {
        toast({
          variant: "error",
          description: "Hotel is required for full package offers",
        });
        return false;
      }

      if (!flights.length || !flights[0]) {
        toast({
          variant: "error",
          description: "At least one flight is required for full package offers",
        });
        return false;
      }
    }

    return true;
  };

  return {
    validateBeforeSubmit
  };
}; 