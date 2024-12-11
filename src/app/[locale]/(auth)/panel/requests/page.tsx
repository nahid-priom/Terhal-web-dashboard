'use client';
import { useTranslations } from 'next-intl';
import React from 'react';

import RequestsTable from '@/components/requests/RequestsTable';

export default function RequestsListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('Request');
  // const [selectedEmployee, setSelectedEmployee] = useState(null);
  //
  // const handleEdit = (employee: any) => {
  //   setSelectedEmployee(employee);
  // };
  //
  // const resetDialog = () => {
  //   setSelectedEmployee(null);
  // };

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <p className="text-xl font-medium">{t('requests')}</p>
      </div>
      <div className="w-full">
        <RequestsTable locale={locale} />
      </div>
    </div>
  );
}
