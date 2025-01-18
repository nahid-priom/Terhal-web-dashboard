'use client';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/common/button';
import { Input } from '@/components/common/input';
import EmployeeDialog from '@/components/employees/EmployeeDialog';
import EmployeesTable from '@/components/employees/EmployeesTable';
import { UserPlus } from '@/components/icons';

export default function EmployeesListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');
  return (
    <div>
      <div className="flex  w-full items-center justify-between bg-primary-hover px-6 py-4">
        <p className="text-xl font-medium text-text-primary-900">{t('pages.employee.title')}</p>
        <EmployeeDialog
          trigger={(
            <Button variant="default">
              {t('components.table.fields.invite')}
              <UserPlus />
            </Button>
          )}
          title={t('pages.employee.inviteEmployee')}
          description={t('pages.employee.sendInvitation')}
        >
          <form className="flex flex-col gap-4">
            <div>
              <div className="w-full">
                <Input
                  type="text"
                  defaultValue=""
                  placeholder="exp: joe@gmail.com"
                  locale={locale}
                />
              </div>
            </div>
            <Button
              variant="default"
            >
              {t('components.table.fields.invite')}
            </Button>
          </form>
        </EmployeeDialog>
      </div>
      <div className="w-full">
        <EmployeesTable locale={locale} />
      </div>
    </div>
  );
}
