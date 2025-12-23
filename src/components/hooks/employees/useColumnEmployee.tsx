import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IEmployee } from '@/apis/employees';
import Link from 'next/link';
import { Button } from '@/components/common/button';
import { Edit, Trash } from '@/components/icons';
import { toLatinDigits } from '@/utils/Helpers';

export default function useEmployeeColumns(
  locale: string,
  setSelectedEmployee: (id: string | null) => void,
) {
  const t = useTranslations('translations');

  const columns = useMemo(
    () =>
      [
        {
          id: 'fullName',
          header: t('components.table.fields.fullName'),
          cell: ({ row: { original } }) => (
            <span>{`${(original as IEmployee).firstName ?? ''} ${(original as IEmployee).lastName ?? ''}`.trim()}</span>
          ),
          enableSorting: false,
        },
        {
          accessorKey: 'email',
          header: t('components.table.fields.email'),
          cell: ({ row: { original } }) => (
            <span className='rtl:font-english-medium'>{toLatinDigits((original as IEmployee).email)}</span>
          ),
          enableSorting: false,
        },
        {
          accessorKey: 'phone',
          header: t('components.table.fields.phoneNumber'),
          cell: ({ row: { original } }) => {


            const phoneNumber = toLatinDigits(
              original?.phone ?? ''
            );

            return (
              <span dir="ltr" className="rtl:font-english-medium">
                {phoneNumber}
              </span>
            );

          },
          enableSorting: false,
        },
        {
          id: 'agency',
          header: t('components.table.fields.agency'),
          cell: ({ row: { original } }) => {
            const employee: any = original as IEmployee;
            const agencyName =
              employee?.agency?.agencyName ??
              employee?.agency?.name ??
              employee?.agencyName ??
              employee?.agencyDetail?.name ??
              '';
            return <span>{agencyName}</span>;
          },
          enableSorting: false,
        },
        {
          id: 'actions',
          header: () => <div className="text-left"></div>,
          cell: ({ row: { original } }) => {
            const employee = original as IEmployee;
            return (
              <div className="flex gap-2">
                <Link href={`/${locale}/panel/employees/${employee.id}/edit`} className="inline-flex items-center">
                  <Edit />
                </Link>
                <Button
                  type="button"
                  variant="link"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedEmployee(employee.id);
                  }} // Open delete dialog
                >
                  <Trash />
                </Button>
              </div>
            );
          },
          enableSorting: false,
        },
      ] as ColumnDef<IEmployee>[],
    [locale, setSelectedEmployee],
  );

  return columns;
}
