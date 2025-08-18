import React from 'react';

import AgencyDetail from '@/components/unauth/common/AgencyDetail';

interface AgenciesProps {
  params: Promise<{ agencyId: string; locale: string }>;
  searchParams: Promise<{ offerId?: string }>;
}

export async function generateMetadata(props: { params: Promise<{ agencyId: string }> }) {
  const params = await props.params;
  return {
    title: `Agency Details - ${params.agencyId}`,
    description: 'View details of the selected agency.',
  };
}

export default async function Agencies(props: AgenciesProps) {
  const searchParams = await props.searchParams;

  const {
    offerId
  } = searchParams;

  const params = await props.params;

  const {
    agencyId,
    locale
  } = params;

  if (!agencyId || !locale) {
    return <div>Error: Missing required parameters</div>;
  }

  return <AgencyDetail agencyId={agencyId} offerId={offerId} locale={locale} />;
}
