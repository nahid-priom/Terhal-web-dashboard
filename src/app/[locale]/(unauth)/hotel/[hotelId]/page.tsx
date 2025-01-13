import React from 'react';

import Hotels from '@/apis/hotel';
import HotelDetail from '@/components/unauth/common/HotelDetail';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils'; // Import the utility function

export default async function OfferDetailPage({
  params: { hotelId, locale },
  searchParams: { offerId },
}: {
  params: { hotelId: string; locale: string };
  searchParams: { offerId?: string };
}) {
  const hotels = new Hotels(publicAxiosInstance);

  try {
    const resp = await hotels.getDetail(hotelId);

    // Use extractData to safely extract the nested data
    const data = extractData(resp);

    return <HotelDetail hotel={data} locale={locale} offerId={offerId} />;
  }
  catch (error) {
    console.error('Failed to fetch hotel details:', error);

    // Optionally handle errors, e.g., render an error message or redirect
    return <div>Error loading hotel details</div>;
  }
}
