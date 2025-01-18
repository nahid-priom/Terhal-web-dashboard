import { useTranslations } from 'next-intl';
import React from 'react';

import type { IOfferDetail } from '@/apis/offers';
import { NarrowRight } from '@/components/icons';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

interface IOfferInfoCardProps {
  data: IOfferDetail;
  locale: string;
}

export default function OfferCard({
  data,
  locale,
}: Readonly<IOfferInfoCardProps>) {
  const t = useTranslations('translations');
  return (
    <div className="mb-3 w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
      <div className="text-base font-medium text-[#667085]">{data?.name}</div>
      <div className="flex items-center gap-3">
        <div className="text-base font-medium text-[#667085]">{data?.from.label}</div>
        <NarrowRight />
        <div className="text-base font-medium text-[#667085]">{data?.to.label}</div>
      </div>

      <div className="flex">
        <div>
          <div className="mb-0.5 text-base font-normal text-[#70707B]">{t('components.table.fields.start_date')}</div>
          <div className="text-base font-medium text-[#3F3F46]">
            {dateWithMonthFormatterLocale(
              (data?.startDate
                ?? new Date().toString()) as unknown as Date,
              locale,
            )}
          </div>
        </div>
        <div>
          <div className="mb-0.5 text-base font-normal text-[#70707B]">{t('components.table.fields.end_date')}</div>
          <div className="text-base font-medium text-[#3F3F46]">
            {dateWithMonthFormatterLocale(
              (data?.endDate
                ?? new Date().toString()) as unknown as Date,
              locale,
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="w-1/2">
          <div className="mb-0.5 text-base font-normal text-[#70707B]">
            {t('components.table.fields.price')}
            :
          </div>
          <div className="text-base font-medium text-[#3F3F46]">
            {data?.price.adult}
            {' '}
            {t('common.buttons.kd')}
          </div>
        </div>
        <div className="w-1/2">
          <div className="mb-0.5 text-base font-normal text-[#70707B]">{t('components.table.fields.package_type')}</div>
          <div className="text-base font-medium text-[#3F3F46]">{data?.offerType}</div>
        </div>
      </div>
    </div>
  );
}
