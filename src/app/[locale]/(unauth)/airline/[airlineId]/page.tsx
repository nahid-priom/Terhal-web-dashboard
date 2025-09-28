import React from 'react';

import AirlinesApi from '@/apis/airlines';
import AirlineDetail from '@/components/unauth/common/AirlineDetial';
import { publicAxiosInstance } from '@/libs/axiosInstance';
import { extractData } from '@/utils/apiUtils';

export default async function AirlineDetailPage(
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

  const airlines = new AirlinesApi(publicAxiosInstance);

  try {
    const resp = await airlines.getDetail(airlineId);
    const data = extractData(resp);

    return <AirlineDetail airline={data} locale={locale} offerId={offerId} />;
  }
  catch (error) {
    console.error('Failed to fetch airline details:', error);
    return <div>Error loading airline details</div>;
  }
}
