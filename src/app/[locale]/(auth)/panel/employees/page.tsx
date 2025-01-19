'use client';

import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import { Button } from '@/components/common/button';
import { Header } from '@/components/common/header';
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
  const [isDialogOpen, setDialogOpen] = useState(false);

  const handleOpenDialog = () => setDialogOpen(true);
  const handleCloseDialog = () => setDialogOpen(false);

  return (
    <>
      <Header
        title={t('pages.employee.title')}
        locale={locale}
        buttonLabel={t('components.table.fields.invite')}
        buttonIcon={<UserPlus />}
        onButtonClick={handleOpenDialog}
      />

      <div className="w-full">
        <EmployeesTable locale={locale} />
      </div>
      <EmployeeDialog
        title={t('pages.employee.inviteEmployee')}
        description={t('pages.employee.sendInvitation')}
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
      >
        <form className="flex flex-col gap-4">
          <div className="w-full">
            <Input
              type="text"
              defaultValue=""
              locale={locale}
            />
          </div>
          <Button type="submit" variant="default">
            {t('components.table.fields.invite')}
          </Button>
        </form>
      </EmployeeDialog>
    </>
  );
}
