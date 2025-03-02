import type { ColumnDef } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';

import type { IPaymentSchema } from '@/apis/payments';

export default function useColumnPayment(
  locale: string,
) {
  const t = useTranslations('translations');

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: 'id',
          header: t('pages.employee.title'),
        },
      ] as ColumnDef<IPaymentSchema>[],
    [locale],
  );

  return columns;
}
