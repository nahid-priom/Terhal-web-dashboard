'use client';
import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IOfferDetail } from '@/apis/offers';
import { Switch } from '@/components/common/switch';
import { useUpdateOffer } from '@/components/hooks/offers/useUpdateOffer';
import { Eye } from '@/components/icons';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

import { useOffers } from './useOffers';

export default function useOfferColumns(locale: string) {
  const updateOffer = useUpdateOffer();

  const offersQuery = useOffers({
    page: 1,
    take: 10,
  });

  const t = useTranslations('translations');

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'name',
          header: t('components.table.fields.offer_name'),
          enableSorting: false,
        },
        {
          accessorKey: 'agencyName',
          header: t('components.table.fields.agency_name'),
          cell: ({ row }) => <p>{row.original.agency.username}</p>,
          enableSorting: false,
        },
        {
          accessorKey: 'to',
          header: t('components.table.fields.destination'),
          cell: ({ row }) => <p>{locale === 'ar' ? row.original.to.labelAr : row.original.to.label}</p>,
          enableSorting: false,
        },
        {
          accessorKey: 'startDate',
          header: t('components.table.fields.date'),
          cell: ({ row }) => (
            <div>
              {dateWithMonthFormatterLocale(row.original.startDate as unknown as Date, locale)}
              {' '}
              -
              {dateWithMonthFormatterLocale(row.original.endDate as unknown as Date, locale)}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: 'createdAt',
          header: t('components.table.fields.created_at'),
          cell: ({ row }) => (
            <div>
              {dateWithMonthFormatterLocale(
                (row.original.createdAt ?? new Date()) as unknown as Date,
                locale,
              )}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: 'price',
          header: t('components.table.fields.price'),
          cell: ({ row }) => (
            <div>
              {row.original.price.adult}
              {t('common.buttons.kd')}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: 'status',
          header: t('components.table.fields.visibility'),
          cell: ({ row }) => (
            <Switch
              checked={row.original.status === 'active'}
              onCheckedChange={async () => {
                try {
                  // Optimistically update the status in the UI
                  const newStatus = row.original.status === 'active' ? 'deactive' : 'active';

                  await updateOffer.mutateAsync({
                    id: row.original.id,
                    data: { status: newStatus },
                  });

                  offersQuery.refetch();
                }
                catch (error: any) {
                  console.error('Error updating offer status:', error);
                }
              }}
            />
          ),
          enableSorting: false,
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
          enableSorting: false,
        },
      ] as ColumnDef<IOfferDetail>[],
    [locale, updateOffer, offersQuery, t], // Dependencies
  );

  return columns;
}
