'use client';
import { useTranslations } from 'next-intl';
import React, { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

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
  const { employees, getEmployees, meta, onRemoveEmployee, loading } = useEmployee();
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const columns = useEmployeeColumns(locale, setSelectedEmployee);
  const t = useTranslations('translations');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialState = useMemo(() => {
    const pageParam = Number(searchParams.get('page')) || 1;
    const takeParam = Number(searchParams.get('take')) || 10;
    const searchTermParam = searchParams.get('searchTerm') || '';
    return { page: pageParam, take: takeParam, searchTerm: searchTermParam };
  }, [searchParams]);

  const [pagination, setPagination] = useState<{ page: number; take: number }>({
    page: initialState.page,
    take: initialState.take,
  });
  const [searchTerm, setSearchTerm] = useState<string>(initialState.searchTerm);

  const syncUrl = (next: { page?: number; take?: number; searchTerm?: string }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next.page !== undefined) params.set('page', String(next.page));
    if (next.take !== undefined) params.set('take', String(next.take));
    if (next.searchTerm !== undefined) {
      if (next.searchTerm) params.set('searchTerm', next.searchTerm);
      else params.delete('searchTerm');
    }
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  useEffect(() => {
    // Intentionally exclude getEmployees to avoid effect re-running on every render
    getEmployees({ page: pagination.page, take: pagination.take, searchTerm });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.page, pagination.take, searchTerm]);

  // edit moved to a dedicated page; local state retained only for delete

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      const nextPage = meta.page + 1;
      setPagination(prev => ({ ...prev, page: nextPage }));
      syncUrl({ page: nextPage });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      const prevPage = meta.page - 1;
      setPagination(prev => ({ ...prev, page: prevPage }));
      syncUrl({ page: prevPage });
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedEmployee) return;
    await onRemoveEmployee(selectedEmployee);
    setSelectedEmployee(null);
    await getEmployees({ page: pagination.page, take: pagination.take, searchTerm });
  };

  // edit moved to a dedicated page
  return (
    <div className="px-6 py-9">
      <BaseTable
        columns={columns}
        dateFilter={false}
        data={employees}
        locale={locale}
        loading={loading}
        meta={meta}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => {
          setSearchTerm(search);
          setPagination(prev => ({ ...prev, page: 1 }));
          syncUrl({ page: 1, searchTerm: search });
        }}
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

      {/* Edit moved to its own page */
      }
    </div>
  );
}
