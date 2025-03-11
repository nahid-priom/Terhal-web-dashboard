import { useTranslations } from 'next-intl';
import React from 'react';

import { Airplane } from '@/components/icons';

export default function AmadeusAirlineCard({
  data,
  locale,
  isSelected,
  onClick,
}: {
  data?: any;
  locale: string;
  isSelected?: boolean;
  onClick?: (data: any) => void;
}) {
  const t = useTranslations('translations');

  return (
    <div
      className={`mb-2 rounded-2xl border bg-[#F6F6F6] p-4 hover:cursor-pointer ${isSelected ? 'border-[#497D83] bg-[#F9FAFB]' : 'border-[#E7E7E7] '}`}
      onClick={() => onClick && onClick(data)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="size-[33px] rounded-full">
            <img
              className="size-full rounded-full"
              src={data?.segments[0]?.airline?.avatar}
              alt=""
            />
          </div>
          <div>
            <div
              className="text-sm font-medium text-[#353535]"
            >
              {locale === 'ar' ? data?.segments[0]?.airline?.nameAr : data?.segments[0]?.airline?.name}
            </div>
            <div className="text-xs font-normal text-[#5D5D5D]">
              {data?.segments?.length}
              {' '}
              {t('components.table.fields.layovers')}
            </div>
          </div>
        </div>
        {data?.class && (
          <div
            className="rounded-full border-2 border-white px-4 py-2 text-xs font-medium text-[#353535] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]"
          >
            {data?.class}
            {' '}
          </div>
        )}
      </div>

      <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>
      {data?.segments.map((segment: any) => (
        <div className="flex w-full items-center">
          <div className="w-1/3">
            <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.from')}</div>
            <div className="text-sm font-medium text-[#353535] lg:text-base">
              {locale === 'ar' ? segment?.from?.city?.labelAr : segment?.from?.city?.label}
            </div>
          </div>

          <div className="relative w-2/3">
            <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                        after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
            >
              {data?.flightType === 'departure' && (
                <Airplane />
              )}

              {data?.flightType === 'inbound' && (
                <div className="rotate-180">
                  <Airplane />
                </div>
              )}
            </div>
            <div className="text-center text-sm font-normal text-[#888888]">
              {segment?.from?.hour}
            </div>
          </div>

          <div className="w-1/3">
            <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.to')}</div>
            <div className="text-sm font-medium text-[#353535] lg:text-base">
              {locale === 'ar' ? segment?.to?.city?.labelAr : segment?.to?.city?.label}
            </div>
          </div>
        </div>

      ))}
    </div>
  );
}
