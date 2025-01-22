'use client';

import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { Header } from '@/components/common/header';
import { useOffers } from '@/components/hooks/offers/useOffers';
import EditResponseForm from '@/components/requests/EditResponseForm';

interface EditResponsePageProps {
  params: {
    locale: string;
    responseId: string;
    requestId: string;
  };
}

export default function EditResponsePage({
  params: { locale, responseId, requestId },
}: EditResponsePageProps) {
  const { getOfferById, offer } = useOffers();
  const t = useTranslations('translations');

  useEffect(() => {
    getOfferById(responseId);
  }, []);

  return (
    <>
      <Header
        title={t('pages.offer.edit_offer')}
        locale={locale}
        backLink={`/${locale}/panel/requests/${requestId}`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">{offer && <EditResponseForm offer={offer} locale={locale} requestId={requestId} getResponseById={getOfferById} />}</div>
    </>
  );
}
