import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IAgencySchema } from '@/apis/users';
import { Switch } from '@/components/common/switch';
import { useAgency } from '@/components/hooks/agencies/useAgency';
import { Eye } from '@/components/icons';

export default function useAgencyColumns(locale: string) {
  const { onUpdateAgency, getAgencies, meta } = useAgency();
  const t = useTranslations('Agency');

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'agencyName',
          header: t('agency_name'),
        },
        {
          accessorKey: 'username',
          header: t('agency_username'),
        },
        {
          accessorKey: 'numberOfOffers',
          header: t('number_of_offers'),
          cell: ({ row: { original } }) => <span>{original.offerCount}</span>,
        },
        {
          accessorKey: 'status',
          header: t('visibility'),
          cell: ({ row }) => (
            <Switch
              checked={row.original.status === 'active'}
              onCheckedChange={async () => {
                // Optimistically update status
                row.original.status = row.original.status === 'active' ? 'deactive' : 'active';
                await onUpdateAgency(row.original.id, {
                  status: row.original.status,
                });
                // Refresh agencies data
                await getAgencies({ page: meta.page, take: meta.take });
              }}
            />
          ),
        },
        {
          id: 'actions',
          header: () => <div className="text-left"></div>,
          cell: ({ row }) => (
            <div>
              <Link href={`/${locale}/panel/agencies/${row.original.id}`}>
                <Eye />
              </Link>
            </div>
          ),
        },
      ] as ColumnDef<IAgencySchema>[],
    [locale,onUpdateAgency, getAgencies, meta.page, meta.take], // Add dependencies
  );

  return columns;
}
