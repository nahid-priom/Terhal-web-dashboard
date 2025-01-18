import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';

import AgenciesTable from '@/components/agencies/AgenciesTable';
import { Button } from '@/components/common/button';
import { Plus } from '@/components/icons';

export default function AgenciesListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');

  return (
    <div>
      <div className="flex  w-full items-center justify-between bg-primary-hover px-6 py-4">
        <p className="text-xl font-medium text-text-primary-900">{t('components.table.fields.agencies')}</p>

        <Button variant="default">
          <Link
            href={`/${locale}/panel/agencies/new`}
            className="flex items-center justify-between gap-1"
          >
            <p className="">{t('common.buttons.create')}</p>
            <Plus />
          </Link>
        </Button>
      </div>
      <div className="w-full">
        <AgenciesTable locale={locale} />
      </div>
    </div>
  );
}
