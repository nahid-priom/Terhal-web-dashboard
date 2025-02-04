'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';
import { WhatsappShareButton } from 'react-share';

import { Airplane, AirplaneOutline, CloseCircle, Left, Share, TickCircle } from '@/components/icons';
import { dateFormatterWithMonthLocale } from '@/utils/locale-date';

export default function AirlineDetail({ airline, locale, offerId }: { airline: any; locale: string; offerId: any }) {
  const router = useRouter();
  const t = useTranslations('translations');

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  return (
    <div className=" relative">
      <div
        className="w-full border-b  border-[#F6F6F6] bg-cover bg-center "
      >
        <div className="flex h-full items-start justify-between p-5">
          <div
            className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
          >
            <div className="text-white rtl:rotate-180" onClick={() => router.push(`/${locale}/offers/${offerId}`)}>
              <Left />
            </div>
          </div>
          <div
            className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]"
          >
            <WhatsappShareButton url={currentUrl}>
              <Share />
            </WhatsappShareButton>
          </div>
        </div>
      </div>

      {airline?.servicesIncluded?.flights?.map((flight: any) => (
        <div className="px-4 py-6" key={flight.id}>
          <div className="mb-3 text-lg font-medium text-[#3D3D3D]">
            {flight.flightType === 'departure' ? t('components.table.fields.departure_flight') : t('components.table.fields.inbound_flight')}
          </div>

          <div
            className="mb-3 rounded-2xl border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]"
          >
            <div className="mb-2 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
              <div className="flex items-center gap-2">
                <div className="size-[33px] rounded-full">
                  <img
                    className="size-full rounded-full"
                    src={flight?.segments[0]?.airline?.avatar}
                    alt=""
                  />
                </div>
                <div>
                  <div className="text-sm font-medium text-[#353535]">{locale === 'ar' ? flight?.segments[0]?.airline?.nameAr : flight?.segments[0]?.airline?.name}</div>
                  <div className="text-xs font-normal text-[#5D5D5D]">
                    1
                    {' '}
                    {t('components.table.fields.layovers')}
                  </div>
                </div>
              </div>

              <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

              <div className="flex w-full items-center">
                <div className="w-1/3">
                  <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.from')}</div>
                  <div className="text-base font-medium text-[#353535]">{locale === 'ar' ? flight?.segments[0]?.from?.city?.labelAr : flight?.segments[0]?.from?.city?.label}</div>
                </div>

                <div className="relative w-2/3">
                  <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                        after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
                  >
                    {flight.flightType === 'departure'
                      ? <Airplane />
                      : (
                          <div className="rotate-180">
                            {' '}
                            <Airplane />
                          </div>
                        )}
                  </div>
                  <div className="text-center text-sm font-normal text-[#888888]">
                    {flight?.segments[0]?.from?.hour}
                  </div>
                </div>

                <div className="w-1/3">
                  <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.to')}</div>
                  <div
                    className="text-base font-medium text-[#353535]"
                  >
                    { locale === 'ar' ? flight?.segments[0]?.to?.city?.labelAr : flight?.segments[0]?.to?.city?.label}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                <div>
                  <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.flight_type')}</div>
                  <div className="text-sm font-medium text-[#353535]">
                    {flight?.class}
                  </div>
                </div>
                <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                <div>
                  <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.baggage')}</div>
                  <div className="text-sm font-medium text-[#353535]">
                    {flight?.segments[0]?.luggageKG}
                    KG
                  </div>
                </div>
              </div>
            </div>

            <div className="px-3 py-4">
              {flight.segments.map((segment: any, index: any) => (
                <div>
                  <div className="mb-3">
                    <div className="text-xs font-normal text-[#888888]">
                      {dateFormatterWithMonthLocale(
                        (segment?.from?.date
                          ?? new Date().toString()) as unknown as Date,
                        locale,
                      )}
                    </div>
                    <div className="text-lg font-medium text-[#353535]">{segment.from.hour}</div>
                    <div className="text-sm font-normal text-[#888888]">
                      {locale === 'ar' ? segment.from?.city?.labelAr : segment.from?.city?.label}
                    </div>
                  </div>

                  <div className="">
                    <div className="text-xs font-normal text-[#888888]">
                      {dateFormatterWithMonthLocale(
                        (segment?.to?.date
                          ?? new Date().toString()) as unknown as Date,
                        locale,
                      )}
                    </div>
                    <div className="text-lg font-medium text-[#353535]">{segment.to.hour}</div>
                    <div className="text-sm font-normal text-[#888888]">
                      {locale === 'ar' ? segment.to?.city?.labelAr : segment.to?.city?.label}
                    </div>
                  </div>
                  {index !== flight.segments.length - 1
                  && (
                    <div className="my-6 flex items-center justify-between rounded-full bg-[#F6F6F6] px-4 py-2">
                      <div className="flex items-center gap-2">
                        <div className="rtl:rotate-90">
                          <AirplaneOutline />
                        </div>
                        <div className="text-sm font-normal">
                          {t('components.table.fields.layover_in')}
                        </div>
                        <div className="text-sm font-medium">
                          Dubai
                        </div>
                      </div>
                      <div
                        className="w-fit rounded-full border-2 border-white px-4 py-2 text-xs font-medium text-[#353535] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]"
                      >
                      </div>
                    </div>
                  )}

                </div>
              ))}

              <div className="mt-6 flex flex-col   space-y-2 rounded-xl bg-[#F6F6F6] p-3">
                <div className="flex items-center gap-2">
                  {flight?.carryOnIncluded ? <TickCircle /> : <CloseCircle />}
                  <div className="text-sm font-normal text-[#353535]">
                    {t('components.table.fields.carry_on')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {flight?.baggageIncluded ? <TickCircle /> : <CloseCircle />}
                  <div className="text-sm font-normal text-[#353535]">
                    {t('components.table.fields.baggage_include')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {flight?.nonExchangeable ? <TickCircle /> : <CloseCircle />}
                  <div className="text-sm font-normal text-[#353535]">
                    {t('components.table.fields.non_exchangeable')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {flight?.nonRefundable ? <TickCircle /> : <CloseCircle />}
                  <div className="text-sm font-normal text-[#353535]">
                    {t('components.table.fields.non_refundable')}
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      ))}
    </div>
  );
}
