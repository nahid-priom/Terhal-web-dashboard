'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/common/button';
import { Plus } from '@/components/icons';
import OffersTable from '@/components/offers/OffersTable';

export default function OffersListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('Offer');

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <p className="text-xl font-medium">{t('all_offers')}</p>
        <Link href={`/${locale}/panel/offers/new`}>
          <Button className="flex cursor-pointer items-center gap-1 rounded-[12px] bg-[#5E9EA6] text-white">
            <p>
              {t('create_offer')}
              r
            </p>
            <div className="flex items-center [&>svg]:pl-2 [&>svg]:pt-1">
              <Plus />
            </div>
          </Button>
        </Link>
      </div>
      <div className="w-full">
        <OffersTable locale={locale} />
      </div>
    </div>
  );
}
