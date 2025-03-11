import { useTranslations } from 'next-intl';
import React from 'react';

import { useHistorySubscription } from '@/components/hooks/subscriptions/useHistorySubscription';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

export default function SubscriptionHistory({ locale }: { locale: string }) {
  const t = useTranslations('translations');
  const { data: historySubscription } = useHistorySubscription();

  enum PaymentStatus {
    PENDING = 'PENDING',
    EXPIRED = 'EXPIRED',
    ACTIVE = 'ACTIVE',
  }

  const getStatusStyles = (status?: string) => {
    switch (status) {
      case PaymentStatus.PENDING:
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-400' };
      case PaymentStatus.EXPIRED:
        return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-400' };
      case PaymentStatus.ACTIVE:
        return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-400' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-400' };
    }
  };

  return (
    <div className="mt-5 w-full lg:w-1/2">
      <div className="mb-5 border-b border-[#E4E7EC] pb-5">
        <div className="mb-1 text-lg font-semibold text-secondary-500">
          {t('pages.subscription.subscription_History')}
        </div>
        <div className="text-sm text-[#475467]">
          Your Subscription History
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {historySubscription && historySubscription.length > 0
          ? (
              <div className="w-full overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#F9FAFB] text-gray-700">
                      <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.start_date')}</th>
                      <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.end_date')}</th>
                      <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.amount')}</th>
                      <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historySubscription?.map((item: any) => {
                      const { bg, text, border } = getStatusStyles(item?.status);
                      return (
                        <tr key={item?.id} className="border-b last:border-none hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-[#101828]">
                            {dateWithMonthFormatterLocale(
                              (item?.startDate
                                ?? new Date().toString()) as unknown as Date,
                              locale,
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-[#101828]">
                            {dateWithMonthFormatterLocale(
                              (item?.endDate
                                ?? new Date().toString()) as unknown as Date,
                              locale,
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-[#101828]">{item?.price}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-lg border px-3 py-1 text-sm font-medium ${bg} ${text} ${border}`}
                            >
                              {item?.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          : ''}
      </div>
    </div>
  );
}
