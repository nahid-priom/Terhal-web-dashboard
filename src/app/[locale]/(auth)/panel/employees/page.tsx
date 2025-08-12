'use client';

import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import EmployeesTable from '@/components/employees/EmployeesTable';
import { Plus } from '@/components/icons';
import { useRouter } from 'next/navigation';

export default function EmployeesListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');
  const router = useRouter();
  const handleGoToNew = () => router.push(`/${locale}/panel/employees/new`);

  return (
    <>
      <Header
        title={t('pages.employee.title')}
        locale={locale}
        buttonLabel={t('common.buttons.create')}
        buttonIcon={<Plus />}
        onButtonClick={handleGoToNew}
      />

      <div className="w-full">
        <EmployeesTable locale={locale} />
      </div>
    </>
  );
}
