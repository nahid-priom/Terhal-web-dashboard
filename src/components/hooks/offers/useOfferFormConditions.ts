import { useCallback, useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';

export const useOfferFormConditions = (
  setSelectedHotel: (hotel: any) => void,
  form: UseFormReturn<any>,
  setSelectedDepartureFlight: (flight: any) => void,
  setSelectedReturnFlight: (flight: any) => void
) => {
  const offerType = form.watch('offerType');
  const fromCode = form.watch('fromCode');
  const toCode = form.watch('toCode');
  const startDate = form.watch('startDate');
  const endDate = form.watch('endDate');

  const clearHotelSection = useCallback(() => {
    setSelectedHotel(null);
    form.setValue('servicesIncluded.hotel', null, { shouldValidate: true });
  }, [setSelectedHotel, form]);

  const clearDepartureFlight = useCallback(() => {
    setSelectedDepartureFlight(null);
    form.setValue('servicesIncluded.flights', null, { shouldValidate: true });
  }, [setSelectedDepartureFlight, form]);
  
  const clearReturnFlight = useCallback(() => {
    setSelectedReturnFlight(null);
    // form.setValue('servicesIncluded.flights', null, { shouldValidate: true });
  }, [setSelectedReturnFlight, form]);

  // Hotel conditions
  useEffect(() => {
    if (offerType === 'hotelOnly' || offerType === 'fullPackage') {
      if (toCode || startDate || endDate) {
        clearHotelSection();
      }
    }
  }, [offerType, toCode, startDate, endDate, clearHotelSection]);

  // Departure flight conditions
  useEffect(() => {
    if (offerType === 'flightOnly' || offerType === 'fullPackage') {
      if (fromCode || toCode || startDate) {
        clearDepartureFlight();
      }
    }
  }, [offerType, fromCode, toCode, startDate, clearDepartureFlight]);

  // Return flight conditions
  useEffect(() => {
    if (offerType === 'flightOnly' || offerType === 'fullPackage') {
      if (fromCode || toCode || endDate) {
        clearReturnFlight();
      }
    }
  }, [offerType, fromCode, toCode, endDate, clearReturnFlight]);
}; 