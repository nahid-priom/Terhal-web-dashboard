import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import AgencyDetails from '@/components/agencies/AgencyDetails';
import { Back } from '@/components/icons';

export default function AgencyDetailsPage({
  params: { agencyId, locale },
}: {
  params: { agencyId: string; locale: string };
}) {
  const t = useTranslations('translations');

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/offers`} className="">
            <div className={locale === 'ar' ? 'rotate-180' : ''}>
              <Back />
            </div>
          </Link>
        </div>
        <div className="">
          <p className="text-xl font-medium">{t('pages.agency.agency_detail')}</p>
        </div>
      </div>

      <div className="w-full bg-white px-6 py-[28px]">
        <AgencyDetails agencyId={agencyId} locale={locale} />
      </div>
    </div>
  );
}
