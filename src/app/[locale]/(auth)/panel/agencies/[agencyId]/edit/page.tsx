'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import UpdateAgenciesForm from '@/components/agencies/EditAgencisForm';
import { useAgency } from '@/components/hooks/agencies/useAgency';
import { Back } from '@/components/icons';

export default function EditAgencyPage({
  params: { locale, agencyId },
}: {
  params: { locale: string; agencyId: string };
}) {
  const { getAgency, agency } = useAgency();
  const t = useTranslations('translations');

  useEffect(() => {
    getAgency(agencyId);
  }, []);

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/agencies`} className="">
            <div className={locale === 'ar' ? 'rotate-180' : ''}>
              <Back />
            </div>
          </Link>

        </div>
        <div className="">
          <p className="text-xl font-medium">{t('pages.agency.edit_agencies')}</p>
        </div>
      </div>
      <div className="w-full px-6 py-[28px]">
        {agency && <UpdateAgenciesForm agency={agency} locale={locale} />}
      </div>
    </div>
  );
}
