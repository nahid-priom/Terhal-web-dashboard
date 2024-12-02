import React from 'react';

import HotelDetail from '@/components/unauth/common/HotelDetail';

export default async function OfferDetailPage({
  params: { hotelId },
}: {
  params: { hotelId: string };
}) {
  return <HotelDetail hotelId={hotelId} />;
}
