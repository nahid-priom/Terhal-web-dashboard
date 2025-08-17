import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import UpdateAgenciesForm from '@/components/agencies/EditAgencisForm';
import { Header } from '@/components/common/header';

interface EditAgencyPageProps {
  params: Promise<{
    locale: string;
    agencyId: string;
  }>;
}

export default function EditAgencyPage(props: EditAgencyPageProps) {
  const params = use(props.params);

  const {
    locale,
    agencyId
  } = params;

  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.agency.edit_agencies')}
        locale={locale}
        backLink={`/${locale}/panel/agencies/${agencyId}`}
        type="back"
      />
      <div className="w-full px-6 py-[28px]">
        <UpdateAgenciesForm agencyId={agencyId} locale={locale} />
      </div>
    </>
  );
}
