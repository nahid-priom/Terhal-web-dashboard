import React from 'react';

import RequestDetails from '@/components/unauth/common/RequestDetails';

export default async function RequestDetailPage({
  params: { requestId, locale },
}: {
  params: { requestId: string; locale: string };
}) {
  return (
    <div>
      <RequestDetails requestId={requestId} locale={locale} />
    </div>
  );
}
