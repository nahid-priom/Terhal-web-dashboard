'use client';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { Input } from '@/components/common/input';
import { Label } from '@/components/common/label';
import useEmployeeColumns from '@/components/hooks/employees/useColumnEmployee';

import { Button } from '../common/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../common/dialog';
import { useEmployee } from '../hooks/employees/useEmployee';
import BaseTable from '../panel/BaseTable';

export default function EmployeesTable({ locale }: { locale: string }) {
  const { employees, getEmployees, meta } = useEmployee();
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null); // Manage selected employee for deletion
  const [editEmployee, setEditEmployee] = useState<any | null>(null); // Manage employee for editing
  const columns = useEmployeeColumns(locale, setSelectedEmployee, setEditEmployee); // Pass setters to the columns hook
  const t = useTranslations('translations');

  useEffect(() => {
    getEmployees({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      getEmployees({ page: meta.page + 1, take: meta.take });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      getEmployees({ page: meta.page - 1, take: meta.take });
    }
  };

  const handleConfirmDelete = async () => {

  };
  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={employees}
        locale={locale}
        meta={meta}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => getEmployees({ page: 1, take: meta.take, searchTerm: search })}
      />

      {/* Delete Confirmation Dialog */}
      {selectedEmployee && (
        <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle className="text-lg font-[600] rtl:text-right">{t('common.message.delete_title')}</DialogTitle>
              <DialogDescription className="w-full">
                <p className="text-[14px] font-[400] rtl:text-right">{t('common.message.delete_des')}</p>
                <div className="mt-[24px] w-full space-y-3">
                  <DialogClose className="w-full">
                    <Button
                      variant="outline"
                      className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-center text-[#F04438]"
                      onClick={handleConfirmDelete}
                    >
                      {t('common.buttons.delete')}
                    </Button>
                  </DialogClose>
                  <DialogClose className="w-full">
                    <Button
                      variant="outline"
                      className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB] text-center"
                    >
                      {t('common.buttons.cancel')}
                    </Button>
                  </DialogClose>
                </div>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Dialog */}
      {editEmployee && (
        <Dialog open={!!editEmployee} onOpenChange={() => setEditEmployee(null)}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle className="text-lg font-[600] rtl:text-right">{t('common.buttons.editList')}</DialogTitle>
              <DialogDescription className="w-full">

                <div className="my-4 flex items-center gap-4">
                  <div className="size-20 rounded-full border border-[rgba(0,0,0,0.08)] bg-gray-400"></div>
                  <div>
                    <div className="mb-2 text-xl font-semibold text-[#101828]">Travel Agency</div>
                    <div className="text-base font-normal text-[#475467]">olivia@untitledui.com</div>
                  </div>
                </div>
                <div className="mb-4 w-full">
                  <Label>Full Name</Label>
                  <Input
                    type="text"
                    defaultValue=""
                    locale={locale}
                  />
                </div>
                <div className="mb-4 w-full">
                  <Label>Phone Number</Label>
                  <Input
                    type="text"
                    defaultValue=""
                    locale={locale}
                  />
                </div>
                <div className="my-5 w-full">
                  <Button
                    className="w-full bg-[#5E9EA6] text-white"
                  >
                    {t('common.buttons.save')}
                  </Button>
                </div>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
