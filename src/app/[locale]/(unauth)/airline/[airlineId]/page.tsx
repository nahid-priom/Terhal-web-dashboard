import React from 'react';

import Offers from '@/apis/offers';
import AirlineDetail from '@/components/unauth/common/AirlineDetial';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export default async function OfferDetailPage(
  props: {
    params: Promise<{ airlineId: string; locale: string }>;
    searchParams: Promise<{ offerId?: string }>;
  }
) {
  const searchParams = await props.searchParams;

  const {
    offerId
  } = searchParams;

  const params = await props.params;

  const {
    airlineId,
    locale
  } = params;

  const offers = new Offers(publicAxiosInstance);

  try {
    const resp = await offers.getDetail(airlineId);
    const data = extractData(resp);

    return <AirlineDetail airline={data} locale={locale} offerId={offerId} />;
  }
  catch (error) {
    console.error('Failed to fetch airline details:', error);
    return <div>Error loading airline details</div>;
  }
}
