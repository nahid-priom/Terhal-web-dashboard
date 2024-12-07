import React from 'react';

import AgencyDetail from '@/components/unauth/common/AgencyDetail';

export default async function OfferDetailPage({
  params: { agencyId, locale },
  searchParams: { offerId },

}: {
  params: { agencyId: string; locale: string };
  searchParams: { offerId?: string };

}) {
  return <AgencyDetail agencyId={agencyId} locale={locale} offerId={offerId} />;
}
