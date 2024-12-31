import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IRequestSchema } from '@/apis/request';
import { Eye, NarrowRight, Trash } from '@/components/icons';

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
          cell: ({ row }) => (
            <div className="flex gap-2">
              {row.original.from.label}
              <NarrowRight />
              {row.original.to.label}
            </div>
          ),
        },
        {
          accessorKey: 'responseStatus',
          header: t('responseStatus'),
          cell: ({ row }) => (
            <div className="flex w-fit items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 text-sm font-medium  text-[#344054]">
              <div
                className={`size-1.5 rounded-full ${
                  row.original.status === 'not-responded' ? 'bg-[#5E9EA6]' : 'bg-[#12284A]'
                }`}
              >

              </div>
              {row.original.status}
            </div>
          ),
        },
        {
          accessorKey: 'requestDate',
          header: t('requestDate'),
          cell: ({ row }) => (
            <div>
              {row.original.createdAt}
            </div>
          ),
        },
        {
          accessorKey: 'offerType',
          header: t('packageType'),
        },
        {
          accessorKey: 'travelers',
          header: t('travelers'),
          cell: ({ row }) => (
            <div className="flex gap-2">
              {row.original.travelers.adult && row.original.travelers.adult > 0
                ? (
                    <div
                      className="w-fit rounded-full border border-[#E9D7FE] bg-[#F9F5FF] px-2 py-0.5 text-xs font-medium text-[#6941C6]"
                    >
                      {row.original.travelers.adult}
                      {' '}
                      adult
                    </div>
                  )
                : null}

              {row.original.travelers.children && row.original.travelers.children > 0
                ? (
                    <div
                      className="w-fit rounded-full border border-[#B2DDFF] bg-[#EFF8FF] px-2 py-0.5 text-xs font-medium text-[#175CD3]"
                    >
                      {row.original.travelers.children}
                      {' '}
                      children
                    </div>
                  )
                : null}

              {row.original.travelers.infant && row.original.travelers.children > 0
                ? (
                    <div
                      className="w-fit rounded-full border border-[#5E9EA6] bg-[#EFF8FF] px-2 py-0.5 text-xs font-medium text-[#5E9EA6]"
                    >
                      {row.original.travelers.infant}
                      {' '}
                      infant
                    </div>
                  )
                : null}
            </div>
          ),
        },
        {
          accessorKey: 'description',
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
                <Eye />
              </Link>

              <Link
                href={`/${locale}/panel/requests/${original.id}`}
                className="text-blue-600 hover:text-blue-800"
              >
                <Trash />
              </Link>
            </div>
          ),
        },
      ] as ColumnDef<IRequestSchema>[],
    [locale], // Add dependencies
  );

  return columns;
}
