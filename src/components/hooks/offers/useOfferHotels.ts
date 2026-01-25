import { useCallback, useState } from 'react';

export function useOfferHotels({ form, searchHotels, toast }: { form: any; searchHotels: any; toast: any }) {
  const [searchedHotels, setSearchedHotels] = useState<any[]>([]);
  const [selectedHotel, setSelectedHotel] = useState<any>(null);

  const search = useCallback(async (query: string) => {
    const startDate = form.getValues('startDate');
    const endDate = form.getValues('endDate');

    if (!startDate || !endDate) {
      toast({ variant: 'error', description: 'Missing dates' });
      return;
    }

    const res = await searchHotels({
      searchQuery: query,
      arrival_date: startDate,
      departure_date: endDate,
    });

    setSearchedHotels(res?.data || []);
  }, []);

  return {
    searchedHotels,
    selectedHotel,
    setSelectedHotel,
    search,
  };
}
