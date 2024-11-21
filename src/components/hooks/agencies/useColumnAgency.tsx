import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useMemo } from 'react';

import type { IAgencySchema } from '@/apis/users';
import { Switch } from '@/components/common/switch';
import { useAgency } from '@/components/hooks/agencies/useAgency';
import { Eye } from '@/components/icons';

export default function useAgencyColumns() {
  const { onUpdateAgency, getAgencies, meta } = useAgency();

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'agencyName',
          header: 'Agency name',
        },
        {
          accessorKey: 'username',
          header: 'Agency username',
        },
        {
          accessorKey: 'numberOfOffers',
          header: 'Number of offers',
          cell: ({ row: { original } }) => <span>{original.offerCount}</span>,
        },
        {
          accessorKey: 'status',
          header: 'Visibility',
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
              <Link href={`/ar/panel/agencies/${row.original.id}`}>
                <Eye />
              </Link>
            </div>
          ),
        },
      ] as ColumnDef<IAgencySchema>[],
    [onUpdateAgency, getAgencies, meta.page, meta.take], // Add dependencies
  );

  return columns;
}
