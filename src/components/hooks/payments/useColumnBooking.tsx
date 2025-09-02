import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IInvoice } from '@/apis/invoices';
import { Eye, Ticket } from '@/components/icons';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

// Define Payment Status Enum
enum PaymentStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

// Function to get localized status text based on the locale
const getLocalizedStatus = (status: PaymentStatus, locale: string) => {
  const statusTranslations: Record<string, Record<PaymentStatus, string>> = {
    en: {
      PENDING: 'Pending',
      PAID: 'Paid',
      CANCELLED: 'Cancelled',
      REFUNDED: 'Refunded',
    },
    ar: {
      PENDING: 'معلق',
      PAID: 'مدفوع',
      CANCELLED: 'ملغي',
      REFUNDED: 'مسترد',
    },
  };

  return statusTranslations[locale]?.[status] || status;
};

// Function to get status styles
const getStatusStyles = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.PENDING:
      return { bg: 'bg-yellow-100', text: 'text-yellow-800' };
    case PaymentStatus.PAID:
      return { bg: 'bg-green-100', text: 'text-green-800' };
    case PaymentStatus.CANCELLED:
      return { bg: 'bg-red-100', text: 'text-red-800' };
    case PaymentStatus.REFUNDED:
      return { bg: 'bg-blue-100', text: 'text-blue-800' };
    default:
      return { bg: 'bg-gray-100', text: 'text-gray-800' };
  }
};

export default function useColumnBooking(locale: string) {
  const t = useTranslations('translations');
  const isAccountant = typeof window !== 'undefined' && localStorage.getItem('role') === 'accountant';

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'invoiceId',
          header: t('components.table.fields.invoiceID'),
        },
        {
          accessorKey: 'amount',
          header: t('components.table.fields.amount'),
          cell: ({ row }) => (
            <>
              {row?.original?.amount}
              {' '}
              {row?.original?.currency}
            </>
          ),
        },
        {
          accessorKey: 'discountAmount',
          header: t('components.table.fields.discountAmount'),
          cell: ({ row }) => (
            <>
              {row?.original?.discountAmount}
              {' '}
              {row?.original?.currency}
            </>
          ),
        },
        {
          accessorKey: 'finalAmount',
          header: t('components.table.fields.finalAmount'),
          cell: ({ row }) => (
            <>
              {row?.original?.finalAmount}
              {' '}
              {row?.original?.currency}
            </>
          ),
        },
        {
          accessorKey: 'customer',
          header: t('components.table.fields.customer'),
          cell: ({ row }) => {
            const status = row.original.status as PaymentStatus;
            if (status === PaymentStatus.PAID) {
              return (
                <>
                  {row?.original?.user?.firstName}
                  {' '}
                  {row?.original?.user?.lastName}
                </>
              );
            }
            return <>-</>;
          },
          enableSorting: false,
        },
        {
          accessorKey: 'agency',
          header: t('components.table.fields.agency'),
          cell: ({ row }) => <>{row?.original?.agency?.agencyName}</>,
          enableSorting: false,
        },
        {
          accessorKey: 'createdAt',
          header: t('components.table.fields.date'),
          cell: ({ row }) => (
            <div>{dateWithMonthFormatterLocale(row?.original?.createdAt as unknown as Date, locale)}</div>
          ),
        },
        {
          accessorKey: 'offer',
          header: t('pages.offer.title'),
          cell: ({ row }) => <>{row?.original?.offer?.name}</>,
          enableSorting: false,
        },
        {
          accessorKey: 'status',
          header: t('components.table.fields.status'),
          cell: ({ row }) => {
            const status = row.original.status as PaymentStatus;
            const { bg, text } = getStatusStyles(status);
            const localizedStatus = getLocalizedStatus(status, locale);

            return (
              <span
                className={`rounded-full px-3 py-2 text-sm font-medium ${bg} ${text}`}
              >
                {localizedStatus}
              </span>
            );
          },
        },
        {
          accessorKey: 'actions',
          header: '',
          cell: ({ row }) => {
            return (
              <div className="flex items-center gap-3">
                {row.original.status === PaymentStatus.PAID && (
                  <Link href={`/${locale}/panel/bookings/${row.original.id}`}>
                    <Eye />
                  </Link>
                )}
                {row.original.status === PaymentStatus.PAID && !isAccountant && (
                  <Link href={`/${locale}/panel/bookings/${row.original.id}/tickets`}>
                    <Ticket />
                  </Link>
                )}
              </div>
            );
          },
          enableSorting: false,
        },
      ] as ColumnDef<IInvoice>[],
    [locale],
  );

  return columns;
}
