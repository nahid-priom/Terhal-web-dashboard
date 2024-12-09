'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/common/button';
import { UserPlus } from '@/components/icons';

export default function OffersListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('Employee');

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <p className="text-xl font-medium">{t('employee')}</p>
        <Link href={`/${locale}/panel/offers/new`}>
          <Button className="flex cursor-pointer items-center gap-1 rounded-[12px] bg-[#5E9EA6] text-white">
            <div className="flex items-center [&>svg]:pr-2 [&>svg]:pt-1">
              <UserPlus />
            </div>
            <p>
              {t('invite')}
            </p>
          </Button>
        </Link>
      </div>
      <div className="w-full">
      </div>
    </div>
  );
}
