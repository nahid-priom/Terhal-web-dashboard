'use client';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import UpdateAgenciesForm from '@/components/agencies/EditAgencisForm';
import { Header } from '@/components/common/header';
import { useAgency } from '@/components/hooks/agencies/useAgency';

interface EditAgencyPageProps {
  params: {
    locale: string;
    agencyId: string;
  };
}

export default function EditAgencyPage({ params: { locale, agencyId } }: EditAgencyPageProps) {
  const { getAgency, agency } = useAgency();
  const t = useTranslations('translations');

  useEffect(() => {
    getAgency(agencyId);
  }, []);

  return (
    <>
      <Header
        title={t('pages.agency.edit_agencies')}
        locale={locale}
        backLink={`/${locale}/panel/agencies/${agencyId}`}
        type="back"
      />
      <div className="w-full px-6 py-[28px]">
        {agency && <UpdateAgenciesForm agency={agency} locale={locale} />}
      </div>
    </>
  );
}
