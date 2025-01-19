'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { useOffers } from '@/components/hooks/offers/useOffers';
import { Back } from '@/components/icons';
import EditOfferForm from '@/components/offers/EditOfferForm';

export default function EditOfferPage({
  params: { locale, offerId },
}: {
  params: { locale: string; offerId: string };
}) {
  const { getOfferById, offer } = useOffers();
  const t = useTranslations('translations');

  useEffect(() => {
    getOfferById(offerId);
  }, []);

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/offers/${offerId}`} className="">
            <div className={locale === 'ar' ? 'rotate-180' : ''}>
              <Back />
            </div>
          </Link>
        </div>
        <div className="">
          <p className="text-xl font-medium">{t('pages.offer.edit_offer')}</p>
        </div>
      </div>
      <div className="w-full px-6 py-[28px]">{offer && <EditOfferForm offer={offer} locale={locale} getOfferById={getOfferById} />}</div>
    </div>
  );
}
