'use client';
import React from 'react';

import AddRequests from '@/components/unauth/common/AddRequest';

export default function NewOfferPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  return (
    <div>
      <AddRequests locale={locale} />
    </div>
  );
}
