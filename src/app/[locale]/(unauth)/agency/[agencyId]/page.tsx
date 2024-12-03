import React from 'react';
import AgencyDetail from '@/components/unauth/common/AgencyDetail';
export default async function OfferDetailPage({
  params: { agencyId, locale },
}: {
  params: { agencyId: string , locale: string};
}) {
  return <AgencyDetail agencyId={agencyId} locale={locale} />;
}
