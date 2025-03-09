import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';

import type { IInvoice } from '@/apis/invoices';
import { Eye } from '@/components/icons';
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
      CANCELLED: 'ملغى',
      REFUNDED: 'مسترد',
    },
  };

  return statusTranslations[locale] ? statusTranslations[locale][status] : status;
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
}; // Import sorting icons

export default function useColumnPayment(locale: string) {
  const t = useTranslations('translations');

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'invoiceId',
          enableSorting: true,
          header: t('components.table.fields.invoiceID'),
          accessorFn: row => row.invoiceId,
        },
        {
          accessorKey: 'amount',
          enableSorting: true,
          header: t('components.table.fields.amount'),
          cell: ({ row }) => (
            <>
              {row.original.amount}
              {' '}
              {row.original.currency}
            </>
          ),
        },
        {
          accessorKey: 'customer',
          enableSorting: true,
          header: t('components.table.fields.customer'),
          cell: ({ row }) => (
            <>
              {row?.original?.user?.firstName ?? '-'}
              {' '}
              {row?.original?.user?.lastName ?? '-'}
            </>
          ),
        },
        {
          accessorKey: 'agency',
          enableSorting: true,
          header: t('components.table.fields.agency'),
          cell: ({ row }) => <>{row?.original?.agency?.agencyName ?? '-'}</>,
        },
        {
          accessorKey: 'createdAt',
          enableSorting: true,
          header: t('components.table.fields.date'),
          cell: ({ row }) => (
            <div>{dateWithMonthFormatterLocale(row?.original?.createdAt as unknown as Date, locale)}</div>
          ),
        },
        {
          accessorKey: 'offer',
          enableSorting: true,
          header: t('pages.offer.offer_info'),
          cell: ({ row }) => <>{row?.original?.offer?.name}</>,
        },
        {
          accessorKey: 'status',
          enableSorting: true,
          header: t('components.table.fields.status'),
          cell: ({ row }) => {
            const status = row.original.status as PaymentStatus;
            const { bg, text } = getStatusStyles(status);
            const localizedStatus = getLocalizedStatus(status, locale);

            return (
              <span className={`rounded-full px-3 py-2 text-sm font-medium ${bg} ${text}`}>
                {localizedStatus}
              </span>
            );
          },
        },
        {
          accessorKey: 'actions',
          header: '',
          enableSorting: false,
          cell: ({ row }) => (
            <div className="flex items-center gap-3">
              <Link href={`/${locale}/panel/invoices/${row.original.id}`}>
                <Eye />
              </Link>
            </div>
          ),
        },
      ] as ColumnDef<IInvoice>[],
    [locale, t],
  );

  return columns;
}
