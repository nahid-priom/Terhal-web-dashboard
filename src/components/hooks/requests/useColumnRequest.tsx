import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IAgencySchema } from '@/apis/users';
import { Edit } from '@/components/icons';

export default function useRequestColumns(
  locale: string,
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
                href={`/${locale}/panel/requests/${original.id}`}
                className="text-blue-600 hover:text-blue-800"
              >
                <Edit />
              </Link>
            </div>
          ),
        },
      ] as ColumnDef<IAgencySchema>[],
    [locale], // Add dependencies
  );

  return columns;
}
