import { useMemo } from 'react';

export function useOfferDerivedState({
  offer,
  categories,
  selectedCategories,
  offerType,
}: {
  offer?: any;
  categories?: any[];
  selectedCategories?: any[];
  offerType?: string;
}) {
  const canShowHotel = offerType === 'hotelOnly' || offerType === 'fullPackage';
  const canShowFlights = offerType === 'flightOnly' || offerType === 'fullPackage';

  const isUmrahSelected = useMemo(() => {
    const cats = offer?.category || selectedCategories || [];
    return cats.some((cat: any) => {
      if (typeof cat === 'object') {
        return ['umrah', 'omrah'].includes(cat.nameEn?.toLowerCase());
      }
      const resolved = categories?.find((c: any) => c.id === cat);
      return ['umrah', 'omrah'].includes(resolved?.nameEn?.toLowerCase());
    });
  }, [offer, categories, selectedCategories]);

  return {
    canShowHotel,
    canShowFlights,
    isUmrahSelected,
  };
}
