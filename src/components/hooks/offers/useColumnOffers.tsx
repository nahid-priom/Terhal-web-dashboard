'use client';
import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IOfferDetail } from '@/apis/offers';
import { Switch } from '@/components/common/switch';
import { Eye } from '@/components/icons';
import { dateFormatter } from '@/utils/date';

import { useOffers } from './useOffers';

export default function useOfferColumns(locale: string) {
  const { updateOffer, getOffers, meta, offers } = useOffers();
  const t = useTranslations('Offer');

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'name',
          header: t('offer_name'),
        },
        {
          accessorKey: 'agencyName',
          header: t('agency_name'),
          cell: ({ row }) => <p>{row.original.agency.username}</p>,
        },
        {
          accessorKey: 'to',
          header: t('destination'),
        },
        {
          accessorKey: 'startDate',
          header: t('date'),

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
          header: t('created_at'),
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
          header: t('price'),
          cell: ({ row }) => (
            <div>
              {row.original.price.adult}
              KD
            </div>
          ),
        },
        {
          accessorKey: 'status',
          header: t('visibility'),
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
