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
    fromCode: '',
    toCode: '',
    offerType: '',
    startDate: null as Date | null,
    endDate: null as Date | null,
  });

  // Add initial load refs for each effect
  const initialLoadRef = useRef(true);

  // Watch form values
  const fromCityWatch = form?.watch('fromCode');
  const toCityWatch = form?.watch('toCode');
  const startDateWatch = form?.watch('startDate');
  const endDateWatch = form?.watch('endDate');
  const offerTypeWatch = form?.watch('offerType');

  // Handle conditions
  useEffect(() => {
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      const initialStartDate = form?.watch('startDate');
      const initialEndDate = form?.watch('endDate');
      
      previousValuesRef.current = {
        ...previousValuesRef.current,
        fromCode: form?.watch('fromCode'),
        toCode: form?.watch('toCode'),
        startDate: initialStartDate,
        endDate: initialEndDate,
      };
      return;
    }
    const fromCodeCurrent = form?.watch('fromCode');
    const fromCodePrevious = previousValuesRef.current.fromCode;
    const toCodeCurrent = form?.watch('toCode');
    const toCodePrevious = previousValuesRef.current.toCode;
    const startDateCurrent = form?.watch('startDate');
    const startDatePrevious = previousValuesRef.current.startDate;
    const endDateCurrent = form?.watch('endDate');
    const endDatePrevious = previousValuesRef.current.endDate;
    const offerType = form?.watch('offerType');

    // Only consider it a change if we have both previous and current values
    const startDateChanged = startDatePrevious && startDateCurrent && 
      (startDateCurrent instanceof Date && startDatePrevious instanceof Date 
        ? startDateCurrent.getTime() !== startDatePrevious.getTime()
        : startDateCurrent !== startDatePrevious);
    
    const endDateChanged = endDatePrevious && endDateCurrent && 
      (endDateCurrent instanceof Date && endDatePrevious instanceof Date 
        ? endDateCurrent.getTime() !== endDatePrevious.getTime()
        : endDateCurrent !== endDatePrevious);

    // const currentFlights = Array.isArray(form?.getValues('servicesIncluded.flights')) 
    //   ? form?.getValues('servicesIncluded.flights') 
    //   : [];
    // const hasDepartureFlight = currentFlights.some((flight: any) => flight.flightType === 'departure');
    // const hasReturnFlight = currentFlights.some((flight: any) => flight.flightType === 'return' || flight.flightType === 'inbound');

    if (toCodePrevious && toCodePrevious !== toCodeCurrent && toCodeCurrent) {
      if (offerType === 'hotelOnly') {
        // For hotel-only offers, we don't automatically clear the hotel when destination changes
        // as the hotel might still be valid for the new destination
        const hasHotel = form?.getValues('servicesIncluded.hotel')?.data;
        if (hasHotel) {
          // Only show a warning, don't clear the hotel
          toast({ 
            variant: 'error', 
            description: 'Destination changed. Please verify if the selected hotel is still available for the new destination.' 
          });
        }
      } else if (offerType === 'fullPackage') {
        const currentFlights = Array.isArray(form?.getValues('servicesIncluded.flights')) 
          ? form?.getValues('servicesIncluded.flights') 
          : [];
        const hasFlights = currentFlights.length > 0;
        const hasHotel = form?.getValues('servicesIncluded.hotel')?.data;
        
        if (hasFlights) {
          form?.setValue('servicesIncluded.flights', []);
          setSelectedDepartureFlight?.(null);
          setSelectedReturnFlight?.(null);
        }

        if (hasHotel) {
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

        // Show a single combined message
        if (hasFlights || hasHotel) {
          toast({ 
            variant: 'error', 
            description: 'To City changed! Please select new flights and hotel for your stay.' 
          });
        }
      } else if (offerType === 'flightOnly') {
        const currentFlights = Array.isArray(form?.getValues('servicesIncluded.flights')) 
          ? form?.getValues('servicesIncluded.flights') 
          : [];
        const hasFlights = currentFlights.length > 0;
        
        if (hasFlights) {
          form?.setValue('servicesIncluded.flights', []);
          setSelectedDepartureFlight?.(null);
          setSelectedReturnFlight?.(null);
          toast({ variant: 'error', description: 'To City changed, all flights removed!' });
        }
      }
    }

    if(fromCodePrevious && fromCodePrevious !== fromCodeCurrent && fromCodeCurrent &&
      (offerType === 'flightOnly' || offerType === 'fullPackage')) {
      const currentFlights = Array.isArray(form?.getValues('servicesIncluded.flights')) 
        ? form?.getValues('servicesIncluded.flights') 
        : [];
      const hasFlights = currentFlights.length > 0;
      
      if (hasFlights) {
        form?.setValue('servicesIncluded.flights', []);
        setSelectedDepartureFlight?.(null);
        setSelectedReturnFlight?.(null);
        toast({ variant: 'error', description: 'From City changed, all flights removed!' });
      }
    }

    if(toCodePrevious && toCodePrevious !== toCodeCurrent && toCodeCurrent &&
      (offerType === 'flightOnly' || offerType === 'fullPackage')) {
      const currentFlights = Array.isArray(form?.getValues('servicesIncluded.flights')) 
        ? form?.getValues('servicesIncluded.flights') 
        : [];
      const hasFlights = currentFlights.length > 0;
      
      if (hasFlights) {
        form?.setValue('servicesIncluded.flights', []);
        setSelectedDepartureFlight?.(null);
        setSelectedReturnFlight?.(null);
        toast({ variant: 'error', description: 'To City changed, all flights removed!' });
      }
    }

    if ((startDateChanged || endDateChanged) && offerType === 'fullPackage') {
      const currentHotel = form?.getValues('servicesIncluded.hotel.data');
      if (currentHotel) {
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
    }
    
    // For hotel-only offers, don't clear hotel on date changes, just show a warning
    if ((startDateChanged || endDateChanged) && offerType === 'hotelOnly') {
      const currentHotel = form?.getValues('servicesIncluded.hotel.data');
      if (currentHotel) {
        toast({ variant: 'error', description: 'Dates changed! Please verify if the selected hotel is still available for the new dates.' });
      }
    }
   
    if((startDateChanged || endDateChanged) && (offerType === 'flightOnly' || offerType === 'fullPackage')) {
      const currentFlights = Array.isArray(form?.getValues('servicesIncluded.flights')) 
        ? form?.getValues('servicesIncluded.flights') 
        : [];
      const hasDepartureFlight = currentFlights.some((flight: any) => flight.flightType === 'departure');
      const hasReturnFlight = currentFlights.some((flight: any) => flight.flightType === 'return' || flight.flightType === 'inbound');

      if (startDateChanged && !endDateChanged) {
        if (hasDepartureFlight) {
          const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'departure');
          form?.setValue('servicesIncluded.flights', updatedFlights);
          setSelectedDepartureFlight?.(null);
          toast({ variant: 'error', description: 'Start date changed, departure flight removed!' });
        }
      }
      else if (!startDateChanged && endDateChanged) {
        if (hasReturnFlight) {
          const updatedFlights = currentFlights.filter((f: any) => f.flightType !== 'inbound' && f.flightType !== 'return');
          form?.setValue('servicesIncluded.flights', updatedFlights);
          setSelectedReturnFlight?.(null);
          toast({ variant: 'error', description: 'End date changed, return flight removed!' });
        }
      }
      else if (startDateChanged && endDateChanged) {
        if (hasDepartureFlight || hasReturnFlight) {
          form?.setValue('servicesIncluded.flights', []);
          setSelectedDepartureFlight?.(null);
          setSelectedReturnFlight?.(null);
          toast({ variant: 'error', description: 'Start and End dates changed, all flights removed!' });
        }
      }
    }

      previousValuesRef.current = {
        ...previousValuesRef.current,
        fromCode:fromCodeCurrent,
        toCode: toCodeCurrent,
        startDate: startDateCurrent,
      endDate: endDateCurrent
    };
  }, [toCityWatch,fromCityWatch, startDateWatch, endDateWatch, offerTypeWatch, form, setSelectedHotel, setSearchedHotels, setHotelSelectionReset, searchIdRef, toast]);

  // Reset all refs when component unmounts
  useEffect(() => {
    return () => {
      initialLoadRef.current = true;
      previousValuesRef.current = {
        fromCode: '',
        toCode: '',
        offerType: '',
        startDate: null,
        endDate: null
      };

    };
  }, []);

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
    const roundTrip = form?.getValues('roundTrip');
    const servicesIncluded = form?.getValues('servicesIncluded') || { hotel: { data: null }, flights: [] };
    const hotel = servicesIncluded?.hotel?.data;
    const flights = Array.isArray(servicesIncluded.flights) ? servicesIncluded.flights : [];
    const departureFlight = flights.find((flight: any) => flight.flightType === 'departure');
    const returnFlight = flights.find((flight: any) => 
      flight && (flight.flightType === 'inbound' || flight.flightType === 'return')
    );

    if (offerType === 'hotelOnly') {
      if (!hotel) {
        toast({
          variant: "error",
          description: "Hotel is required for hotel-only offers",
        });
        return false;
      }

      if (flights && flights.length > 0) {
        // toast({
        //   variant: "error",
        //   description: "Hotel-only offers should not include flight data",
        // });
        form?.setValue('servicesIncluded.flights', []);
        setSelectedDepartureFlight?.(null);
        setSelectedReturnFlight?.(null);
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

      if (!departureFlight) {
       
          toast({
            variant: "error",
            description: "Departure flight is required for flight-only offers",
          });
        
        return false;
      }

      // Check if round trip is required but return flight is missing
      if (roundTrip && !returnFlight) {
        toast({
          variant: "error",
          description: "Return flight is required for round trip offers",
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

      if (!departureFlight) {
          toast({
            variant: "error",
            description: "Departure flight is required for full package offers",
          });
        return false;
      }

      // Check if round trip is required but return flight is missing for full package
      if (roundTrip && !returnFlight) {
        toast({
          variant: "error",
          description: "Return flight is required for round trip offers",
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