import { useEffect, useRef } from 'react';

interface UseEditOfferInitProps {
  offer: any;
  form: any;
  locale: any;
  getCities: any;
  setImages: any;
  setVideos: any;
  setImagesId: any;
  setSelectedHotel: any;
  setSelectedRoomTypes: any;
  setSelectedDepartureFlight: any;
  setSelectedReturnFlight: any;
}

export function useEditOfferInit({
  offer,
  form,
  locale,
  getCities,
  setImages,
  setVideos,
  setImagesId,
  setSelectedHotel,
  setSelectedRoomTypes,
  setSelectedDepartureFlight,
  setSelectedReturnFlight,
}: UseEditOfferInitProps) {
  const originalOfferRef = useRef<any>(null);
  const didSearchRef = useRef({ from: false, to: false });

  useEffect(() => {
    if (!offer || originalOfferRef.current) return;

    originalOfferRef.current = {
      name: offer.name,
      nameAr: offer.nameAr,
      price: offer.price,
      quantity: offer.quantity,
      status: offer.status,
      from: offer.from?.id,
      to: offer.to?.id,
      fromCode: offer.from?.code,
      toCode: offer.to?.code,
      startDate: offer.startDate,
      endDate: offer.endDate,
      expiredDate: offer.expiredDate,
      offerType: offer.offerType,
      roundTrip: offer.roundTrip,
      category: offer.category?.map((c: any) => c.id) || [],
      servicesIncluded: offer.servicesIncluded,
    };
  }, [offer]);

  useEffect(() => {
    if (!offer) return;

    form.reset({
      ...offer,
      from: offer.from?.id,
      to: offer.to?.id,
      fromCode: offer.from?.code,
      toCode: offer.to?.code,
      category: offer.category?.map((c: any) => c.id) || [],
    });

    setImages(offer.images || []);
    setVideos(offer.videos || []);
    setImagesId(offer.imagesId || []);

    if (offer.servicesIncluded?.hotel?.data) {
      setSelectedHotel(offer.servicesIncluded.hotel.data);
    }

    const flights = offer.servicesIncluded?.flights || [];
    setSelectedDepartureFlight(
      flights.find((f: any) => f.flightType === 'departure')
    );
    setSelectedReturnFlight(
      flights.find((f: any) =>
        ['return', 'inbound'].includes(f.flightType)
      )
    );

    if (offer.from) {
      didSearchRef.current.from = true;
      getCities('from', '', offer.from);
    }

    if (offer.to) {
      didSearchRef.current.to = true;
      getCities('to', '', offer.to);
    }
  }, [offer]);

  return { originalOfferRef };
}
