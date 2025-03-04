import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import type { IPaymentSchema } from '@/apis/payments';
import { Button } from '@/components/common/button';

export default function useColumnPayment(locale: string) {
  const t = useTranslations('translations');
  const [statuses, setStatuses] = useState<Record<string, string>>({});

  const handleStatusChange = (id: string, newStatus: string) => {
    setStatuses(prev => ({ ...prev, [id]: newStatus }));
  };
  const dropdownStyles = 'bg-white border border-gray-300 shadow-md rounded-md p-1';
  const dropdownItemStyles = 'px-4 py-2 hover:bg-gray-100 cursor-pointer rounded-md';

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'id',
          header: 'Transaction ID',
        },
        {
          accessorKey: 'amount',
          header: 'Amount',
        },
        {
          accessorKey: 'customer',
          header: 'Customer',
        },
        {
          accessorKey: 'agency',
          header: t('components.table.fields.agency'),
        },
        {
          accessorKey: 'date',
          header: 'Date',
        },
        {
          accessorKey: 'offer',
          header: 'Offer',
        },
        {
          accessorKey: 'status',
          header: 'Status',
        },
        {
          accessorKey: 'actions',
          header: '',
          cell: ({ row }) => {
            const payment = row.original;
            const currentStatus = statuses[payment.id] || payment.status;
            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">{currentStatus}</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className={dropdownStyles}>
                  <DropdownMenuItem className={dropdownItemStyles} onClick={() => handleStatusChange(payment.id, 'pay')}>
                    Pay
                  </DropdownMenuItem>
                  <DropdownMenuItem className={dropdownItemStyles} onClick={() => handleStatusChange(payment.id, 'refund')}>
                    Refund
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
        },
      ] as ColumnDef<IPaymentSchema>[],
    [locale, statuses],
  );

  return columns;
}
