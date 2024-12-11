'use client';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { Button } from '@/components/common/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/common/dialog';
import useRequestColumns from '@/components/hooks/requests/useColumnRequest';
import { useRequest } from '@/components/hooks/requests/useRequest';

import BaseTable from '../panel/BaseTable';

export default function RequestsTable({ locale }: { locale: string }) {
  const { requests, getRequests, meta } = useRequest();
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null); // Manage selected employee for deletion
  const columns = useRequestColumns(locale, setSelectedEmployee);
  const a = useTranslations('Actions');
  const t = useTranslations('Request');

  useEffect(() => {
    getRequests({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      getRequests({ page: meta.page + 1, take: meta.take });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      getRequests({ page: meta.page - 1, take: meta.take });
    }
  };

  const handleConfirmDelete = async () => {

  };
  return (
    <div className="px-[24px] py-[40px]">
      <BaseTable
        columns={columns}
        dateFilter={true}
        data={requests}
        locale={locale}
        meta={meta} // Pass meta to BaseTable
        onNextPage={handleNextPage} // Pass pagination functions to BaseTable
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => getRequests({ page: 1, take: meta.take, searchTerm: search })}
      />

      {/* Delete Confirmation Dialog */}
      {selectedEmployee && (
        <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle className="text-lg font-[600] rtl:text-right">{t('delete_title')}</DialogTitle>
              <DialogDescription className="w-full">
                <p className="text-[14px] font-[400] rtl:text-right">{t('delete_des')}</p>
                <div className="mt-[24px] w-full space-y-3">
                  <DialogClose className="w-full">
                    <Button
                      variant="outline"
                      className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-center text-[#F04438]"
                      onClick={handleConfirmDelete}
                    >
                      {a('delete')}
                    </Button>
                  </DialogClose>
                  <DialogClose className="w-full">
                    <Button
                      variant="outline"
                      className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB] text-center"
                    >
                      {a('cancel')}
                    </Button>
                  </DialogClose>
                </div>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
