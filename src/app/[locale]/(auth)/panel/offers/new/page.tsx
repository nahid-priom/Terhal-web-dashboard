'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Back } from '@/components/icons';
import CreateOfferForm from '@/components/offers/CreateOffersFrom';

export default function NewOfferPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');
  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-6 py-4">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/offers`}>
            <div className={locale === 'ar' ? 'rotate-180' : ''}>
              <Back />
            </div>
          </Link>
        </div>
        <div className="">
          <p className="text-xl font-medium">{t('pages.offer.create_offer')}</p>
        </div>
      </div>

      <div className="w-full px-6 py-[28px]">
        <CreateOfferForm props={locale} />
      </div>
    </div>
  );
}
