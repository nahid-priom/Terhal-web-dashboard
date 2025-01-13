import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IAgencySchema } from '@/apis/users';
import { Edit, Trash } from '@/components/icons';

export default function useEmployeeColumns(
  locale: string,
  setSelectedEmployee: (id: string | null) => void,
  setEditEmployee: (employee: IAgencySchema | null) => void,
) {
  const t = useTranslations('Employee');

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'employee',
          header: t('employee'),
        },
        {
          accessorKey: 'email',
          header: t('email'),
        },
        {
          accessorKey: 'phoneNumber',
          header: t('phoneNumber'),
        },
        {
          id: 'actions',
          header: () => <div className="text-left"></div>,
          cell: ({ row: { original } }) => (
            <div className="flex gap-2">
              <button
                onClick={() => setEditEmployee(original)} // Open edit dialog
                className="text-blue-600 hover:text-blue-800"
              >
                <Edit />
              </button>
              <button
                onClick={() => setSelectedEmployee(original.id)} // Open delete dialog
                className="text-red-600 hover:text-red-800"
              >
                <Trash />
              </button>
            </div>
          ),
        },
      ] as ColumnDef<IAgencySchema>[],
    [locale, setSelectedEmployee, setEditEmployee],
  );

  return columns;
}
