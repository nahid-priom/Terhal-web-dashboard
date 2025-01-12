import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';

import type { IRequestSchema } from '@/apis/request';
import { Eye, NarrowRight, Trash } from '@/components/icons';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

export default function useRequestColumns(
  locale: string,
  onDelete?: (id: string) => void,
) {
  const t = useTranslations('Request');
  const o = useTranslations('Offer');
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole || 'agency'); // Fallback role if `role` is not set
  }, []);

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'destination',
          header: t('destination'),
          cell: ({ row }) => (
            <div className="flex gap-2">
              {locale === 'ar' ? row.original.from.labelAr : row.original.from.label}
              <NarrowRight />
              {locale === 'ar' ? row.original.to.labelAr : row.original.to.label}
            </div>
          ),
        },
        {
          accessorKey: 'responseStatus',
          header: t('responseStatus'),
          cell: ({ row }) => {
            const { status } = row.original;

            let bgColor = 'bg-[#12284A]'; // Default for "responded"
            let label = t('responded');

            if (status === 'not-responded') {
              bgColor = 'bg-[#5E9EA6]';
              label = t('not-responded');
            }
            else if (status === 'expired') {
              // Use whatever color you'd like for "expired"
              bgColor = 'bg-red-500';
              label = t('expired');
            }

            return (
              <div className="flex w-fit items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 text-sm font-medium text-[#344054]">
                <div className={`size-1.5 rounded-full ${bgColor}`} />
                {label}
              </div>
            );
          },
        },
        {
          accessorKey: 'requestDate',
          header: t('requestDate'),
          cell: ({ row }) => (
            <div>
              {dateWithMonthFormatterLocale(
                (row.original.createdAt ?? new Date()) as unknown as Date,
                locale,
              )}
            </div>
          ),
        },
        {
          accessorKey: 'offerType',
          header: t('packageType'),
          cell: ({ row }) => (
            <div>
              {row.original.offerType === 'hotelOnly' && (
                <div>
                  {o('only_hotel')}
                </div>
              )}
              {row.original.offerType === 'flightOnly' && (
                <div>
                  {o('only_flight')}
                </div>
              )}
              {row.original.offerType === 'fullPackage' && (
                <div>
                  {o('full_package')}
                </div>
              )}
            </div>
          ),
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
                      {o('adult_type')}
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
                      {o('children_type')}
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
                      {o('infant_type')}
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

              {role === 'admin' && (
                <div
                  className="text-blue-600 hover:text-blue-800"
                  onClick={() => onDelete?.(original.id)}
                >
                  <Trash />
                </div>
              )}

            </div>
          ),
        },
      ] as ColumnDef<IRequestSchema>[],
    [locale, onDelete], // Add dependencies
  );

  return columns;
}
