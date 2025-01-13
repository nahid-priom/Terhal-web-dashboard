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
  const t = useTranslations('Employee');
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
        <p className="text-xl font-medium">{t('employee')}</p>
        <EmployeeDialog
          trigger={(
            <Button className="flex cursor-pointer items-center gap-1 rounded-[12px] bg-[#5E9EA6] text-white">
              <div className="flex items-center [&>svg]:pr-2 [&>svg]:pt-1">
                <UserPlus />
              </div>
              <p>{t('invite')}</p>
            </Button>
          )}
          title={t('inviteEmployee')}
          description={t('sendInvitation')}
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
              className="w-full bg-[#5E9EA6] text-white"
            >
              {t('invite')}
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
