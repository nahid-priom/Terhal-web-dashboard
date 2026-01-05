import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';

import { Airplane } from '@/components/icons';
import FlightDuration from '@/components/offers/FlightDuration';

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

  /**
   * Extract UNIQUE airlines from all segments
   */
  const airlines = useMemo(() => {
    if (!data?.segments?.length) return [];

    const map = new Map<string, any>();

    data.segments.forEach((segment: any) => {
      const airline = segment?.airline;
      if (airline?.id && !map.has(airline.id)) {
        map.set(airline.id, airline);
      }
    });

    return Array.from(map.values());
  }, [data?.segments]);

  /**
   * Airline names & logos
   */
  const airlineNames = airlines.map((airline: any) =>
    locale === 'ar'
      ? airline?.nameAr || airline?.name || 'Unknown Airline'
      : airline?.name || 'Unknown Airline'
  );

  const airlineLogos = airlines.map(
    (airline: any) =>
      airline?.avatar ||
      airline?.logo ||
      '/images/no-image-placeholder.jpg'
  );

  /**
   * Helpers
   */
  const getCityName = (cityData: any): string => {
    if (!cityData) return 'Unknown';

    if (typeof cityData === 'string') return cityData;

    if (typeof cityData === 'object') {
      if (locale === 'ar' && cityData.labelAr) return cityData.labelAr;
      if (cityData.label) return cityData.label;

      for (const key in cityData) {
        if (typeof cityData[key] === 'string') {
          return cityData[key];
        }
      }
    }

    return 'Unknown';
  };

  /**
   * Luggage info
   */
  const luggage =
    data?.luggage ??
    data?.baggage ??
    data?.segments?.[0]?.luggageKG ??
    0;

  const pieces =
    data?.pieces ??
    data?.segments?.[0]?.pieces ??
    0;

  const carryOnPieces =
    data?.carryOnPieces ??
    data?.segments?.[0]?.carryOnPieces ??
    0;

  return (
    <div
      className={`mb-2 rounded-2xl border p-4 hover:cursor-pointer ${isSelected
        ? 'border-[#497D83] bg-[#F9FAFB]'
        : 'border-[#E7E7E7] bg-[#F6F6F6]'
        }`}
      onClick={() => onClick && onClick(data)}
    >
      {/* ===== Airline Header ===== */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Logos */}
          <div className="flex flex-col justify-start items-start gap-1">
            {airlineLogos.map((logo: string, index: number) => (
              <div
                key={index}
                className="h-[48px] w-[48px] rounded-full border bg-white"
              >
                <img
                  className="size-full rounded-full object-contain"
                  src={logo}
                  alt={airlineNames[index]}
                  title={airlineNames[index]}
                  onError={(e) => {
                    e.currentTarget.src =
                      '/images/no-image-placeholder.jpg';
                  }}
                />
              </div>
            ))}
          </div>

          {/* Names */}
          <div>
            <div className="text-sm font-medium text-[#353535]">
              {airlineNames.join(' + ')}
            </div>
            <div className="text-xs font-normal text-[#5D5D5D]">
              {(data?.segments?.length || 1) - 1}{' '}
              {t('components.table.fields.layovers')}
            </div>
          </div>
        </div>
      </div>

      <div className="my-4 h-px w-full bg-[#E7E7E7]" />

      {/* ===== Flight Meta ===== */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        {data?.class && (
          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-[#353535]">
              {t('components.table.fields.flight_type')}:
            </span>
            <span className="text-xs text-[#5D5D5D] uppercase">
              {data.class === 'economy'
                ? t('components.table.fields.economy')
                : data.class === 'premium_economy'
                  ? t('components.table.fields.premium_economy')
                  : data.class === 'business'
                    ? t('components.table.fields.business')
                    : data.class === 'first_class'
                      ? t('components.table.fields.first_class')
                      : data.class}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-[#353535]">
            {t('components.table.fields.luggage_count')} (kg):
          </span>
          <span className="text-xs text-[#5D5D5D]">
            {luggage}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-[#353535]">
            {t('components.table.fields.pieces')}:
          </span>
          <span className="text-xs text-[#5D5D5D]">
            {pieces}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-[#353535]">
            {t('components.table.fields.carry_on')}:
          </span>
          <span className="text-xs text-[#5D5D5D]">
            {carryOnPieces}
          </span>
        </div>
      </div>

      {/* ===== Segments ===== */}
      {Array.isArray(data?.segments) &&
        data.segments.map((segment: any, index: number) => {
          const fromCity = getCityName(segment?.from?.city);
          const toCity = getCityName(segment?.to?.city);

          const time = segment?.from?.hour || '';
          const formattedTime = time
            ? time.replace(/:\d{2}(\s|$)/, '$1')
            : '';

          return (
            <div>
              <div className="flex w-full items-center" key={index}>
                <div className={`w-1/3`}>
                  <div className="text-xs font-normal text-[#888888]">
                    {t('components.table.fields.from')}
                  </div>
                  <div className="text-sm font-medium text-[#353535] lg:text-base">
                    {fromCity}
                  </div>
                  {isSelected ? <div className="text-xs font-normal text-[#888888]">
                    {segment?.from?.hour}
                  </div> : null}
                </div>

                <div className={`relative w-2/3`}>
                  <div className="relative mx-auto my-2 w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]">
                    {locale === 'ar' ? (
                      <div className="rtl:rotate-180">
                        <Airplane />
                      </div>
                    ) : (
                      <Airplane />
                    )}
                  </div>
                  <div className="text-center text-sm font-normal text-[#888888]">
                    {formattedTime}
                  </div>
                </div>


                <div className={`w-1/3`}>
                  <div className="text-xs font-normal text-[#888888]">
                    {t('components.table.fields.to')}
                  </div>
                  <div className="text-sm font-medium text-[#353535] lg:text-base">
                    {toCity}
                  </div>
                  {isSelected ? <div className="text-xs font-medium text-[#888888]">
                    {segment.to.hour}
                  </div> : null}
                </div>

              </div>
              {isSelected ? <div className="text-sm font-normal text-[#888888] flex justify-start items-center">
                <FlightDuration mins={segment?.durationMinutes || 0} />
              </div> : null}
            </div>
          );
        })}
    </div>
  );
}
