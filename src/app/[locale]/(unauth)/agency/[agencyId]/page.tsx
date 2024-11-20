import React from 'react';
import AgencyDetail from '@/components/unauth/common/AgencyDetail';
export default async function OfferDetailPage({
  params: { agencyId },
}: {
  params: { agencyId: string };
}) {
  return <AgencyDetail agencyId={agencyId} />;
}
