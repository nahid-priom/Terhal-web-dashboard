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
  const t = useTranslations('translations');

  return (
    <div>
      <div className="flex  w-full items-center justify-between bg-primary-hover px-6 py-4">
        <p className="text-xl font-medium text-text-primary-900">{t('pages.offer.title')}</p>
        <Link href={`/${locale}/panel/offers/new`}>
          <Button variant="default">
            {t('common.buttons.create')}
            <Plus />
          </Button>
        </Link>
      </div>
      <div className="w-full">
        <OffersTable locale={locale} />
      </div>
    </div>
  );
}
