import { useTranslations } from 'next-intl';
import React from 'react';

import AgenciesTable from '@/components/agencies/AgenciesTable';
import { Header } from '@/components/common/header';
import { Plus } from '@/components/icons';

interface AgenciesListPageProps {
  params: { locale: string };
}

export default function AgenciesListPage({ params: { locale } }: AgenciesListPageProps) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('components.table.fields.agencies')}
        locale={locale}
        createLink="/panel/agencies/new"
        buttonLabel={t('common.buttons.create')}
        buttonIcon={<Plus />}
      />

      <div className="w-full">
        <AgenciesTable locale={locale} />
      </div>
    </>
  );
}
