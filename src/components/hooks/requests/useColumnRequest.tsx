import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IAgencySchema } from '@/apis/users';
import { Edit, Trash } from '@/components/icons';

export default function useRequestColumns(
  locale: string,
  setSelectedEmployee: (id: string | null) => void,
) {
  const t = useTranslations('Request');
  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'destination',
          header: t('destination'),
        },
        {
          accessorKey: 'responseStatus',
          header: t('responseStatus'),
        },
        {
          accessorKey: 'requestDate',
          header: t('requestDate'),
        },
        {
          accessorKey: 'packageType',
          header: t('packageType'),
        },
        {
          accessorKey: 'travelers',
          header: t('travelers'),
        },
        {
          accessorKey: 'customerNote',
          header: t('customerNote'),
        },
        {
          id: 'actions',
          header: () => <div className="text-left"></div>,
          cell: ({ row: { original } }) => (
            <div className="flex gap-2">
              <Link
                href={`/${locale}/panel/requests/${original.id}/response/new`}
                className="text-blue-600 hover:text-blue-800"
              >
                <Edit />
              </Link>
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
    [locale, setSelectedEmployee], // Add dependencies
  );

  return columns;
}
