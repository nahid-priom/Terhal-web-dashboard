import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IAgencySchema } from '@/apis/users';
import { Button } from '@/components/common/button';
import { Edit, Trash } from '@/components/icons';

export default function useEmployeeColumns(
  locale: string,
  setSelectedEmployee: (id: string | null) => void,
  setEditEmployee: (employee: IAgencySchema | null) => void,
) {
  const t = useTranslations('translations');

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'employee',
          header: t('pages.employee.title'),
          enableSorting: false,
        },
        {
          accessorKey: 'email',
          header: t('components.table.fields.email'),
          enableSorting: false,
        },
        {
          accessorKey: 'phoneNumber',
          header: t('components.table.fields.phoneNumber'),
          enableSorting: false,
        },
        {
          id: 'actions',
          header: () => <div className="text-left"></div>,
          cell: ({ row: { original } }) => (
            <div className="flex gap-2">
              <Button
                variant="link"
                onClick={() => setEditEmployee(original)} // Open edit dialog
              >
                <Edit />
              </Button>
              <Button
                variant="link"
                onClick={() => setSelectedEmployee(original.id)} // Open delete dialog
              >
                <Trash />
              </Button>
            </div>
          ),
          enableSorting: false,
        },
      ] as ColumnDef<IAgencySchema>[],
    [locale, setSelectedEmployee, setEditEmployee],
  );

  return columns;
}
