import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IAgencySchema } from '@/apis/users';
import { useRequest } from '@/components/hooks/requests/useRequest';
import { Eye, Trash } from '@/components/icons';

export default function useRequestColumns(locale: string) {
  const { onUpdateRequest, getRequests, meta } = useRequest();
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
          cell: ({ row }) => (
            <div className="flex gap-2">
              <div
                className="text-blue-600 hover:text-blue-800"
              >
                <Link href={`/${locale}/panel/requests/${row.original.id}`}>
                  <Eye />
                </Link>
              </div>
              <button
                className="text-red-600 hover:text-red-800"
              >
                <Trash />
              </button>
            </div>
          ),
        },
      ] as ColumnDef<IAgencySchema>[],
    [locale, onUpdateRequest, getRequests, meta.page, meta.take], // Add dependencies
  );

  return columns;
}
