import { useEffect } from 'react';
import type { UseFormReturn } from 'react-hook-form';

type City = { id: string; code: string };

/**
 * Soft sync: Hotel city defaults to To (destination) for fullPackage and stays in sync
 * when To changes, unless the user has manually overridden (hotelCityAuto === false).
 */
export function useSyncHotelCityToToCity(
  form: UseFormReturn<any>,
  offerType: string,
  citiesTo?: City[]
) {
  const to = form.watch('to');

  useEffect(() => {
    if (offerType !== 'fullPackage') return;
    if (!to || typeof to !== 'string' || !to.trim()) return;

    const hotelCity = form.getValues('hotelCity');
    const hotelCityAuto = form.getValues('hotelCityAuto');

    // Sync when hotel city is empty or still in "follow To" mode
    if (!hotelCity?.trim() || hotelCityAuto === true) {
      form.setValue('hotelCity', to.trim(), { shouldDirty: true, shouldValidate: true });
      form.setValue('hotelCityAuto', true, { shouldDirty: false });

      // Keep hotelCityCode in sync so the dropdown shows the correct option
      if (Array.isArray(citiesTo) && citiesTo.length > 0) {
        const city = citiesTo.find((c) => c.id === to.trim());
        if (city?.code) {
          form.setValue('hotelCityCode', city.code, { shouldDirty: true });
        }
      }
    }
    // Intentionally only depend on offerType and to to avoid loops
  }, [offerType, to]);
}
