import React from 'react';

import AgencyDetail from '@/components/unauth/common/AgencyDetail';

interface AgenciesProps {
  params: { agencyId: string; locale: string };
  searchParams: { offerId?: string };
}

export async function generateMetadata({ params }: { params: { agencyId: string } }) {
  return {
    title: `Agency Details - ${params.agencyId}`,
    description: 'View details of the selected agency.',
  };
}

export default async function Agencies({
  params: { agencyId, locale },
  searchParams: { offerId },
}: AgenciesProps) {
  if (!agencyId || !locale) {
    return <div>Error: Missing required parameters</div>;
  }

  return <AgencyDetail agencyId={agencyId} offerId={offerId} locale={locale} />;
}
