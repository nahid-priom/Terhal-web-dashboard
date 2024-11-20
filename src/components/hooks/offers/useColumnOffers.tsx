'use client';
import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useMemo } from 'react';

import type { IOfferDetail } from '@/apis/offers';
import { Switch } from '@/components/common/switch';
import { Eye } from '@/components/icons';
import { dateFormatter } from '@/utils/date';

import { useOffers } from './useOffers';

export default function useOfferColumns(locale: string) {
  const { updateOffer, getOffers, meta, offers } = useOffers();

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'name',
          header: 'Offer name',
        },
        {
          accessorKey: 'agencyName',
          header: 'Agency Name',
          cell: ({ row }) => <p>{row.original.agency.username}</p>,
        },
        {
          accessorKey: 'to',
          header: 'Destination',
        },
        {
          accessorKey: 'startDate',
          header: ' Date',
          cell: ({ row }) => (
            <div>
              {dateFormatter(row.original.startDate as unknown as Date)}
              {' '}
              -
              {dateFormatter(row.original.endDate as unknown as Date)}
            </div>
          ),
        },
        {
          accessorKey: 'createdAt',
          header: 'Created At',
          cell: ({ row }) => (
            <div>
              {dateFormatter(
                (row.original.createdAt ?? new Date()) as unknown as Date,
              )}
            </div>
          ),
        },
        {
          accessorKey: 'price',
          header: 'Price',
          cell: ({ row }) => (
            <div>
              {row.original.price.adult}
              $
            </div>
          ),
        },
        {
          accessorKey: 'status',
          header: 'Visibility',
          cell: ({ row }) => (
            <Switch
              checked={row.original.status === 'active'}
              onCheckedChange={async () => {
                // Toggle status in the UI immediately
                row.original.status = row.original.status === 'active' ? 'deactive' : 'active';
                await updateOffer(row.original.id, {
                  status: row.original.status,
                });
                // Refresh data
                await getOffers({ page: meta.page, take: meta.take });
              }}
            />
          ),
        },
        {
          id: 'actions',
          header: () => <div className="text-left"></div>,
          cell: ({ row }) => (
            <div>
              <Link href={`/${locale}/panel/offers/${row.original.id}`}>
                <Eye />
              </Link>
            </div>
          ),
        },
      ] as ColumnDef<IOfferDetail>[],
    [locale, updateOffer, getOffers, meta.page, meta.take, offers], // Updated dependencies
  );

  return columns;
}
