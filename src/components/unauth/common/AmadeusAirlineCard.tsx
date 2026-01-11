import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';

import { Airplane, AirplaneOutline } from '@/components/icons';
import FlightDuration from '@/components/offers/FlightDuration';
import { minsToHoursMinutes } from '@/utils/Helpers';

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
  const layoverDuration = useMemo(() => {
    if (!Array.isArray(data?.segments)) return 0;

    let total = 0;

    for (let i = 0; i < data.segments.length - 1; i++) {
      const currentToDate = data.segments[i]?.to?.date;
      const nextFromDate = data.segments[i + 1]?.from?.date;

      if (currentToDate && nextFromDate) {
        const toTime = new Date(currentToDate).getTime();
        const fromTime = new Date(nextFromDate).getTime();

        if (!isNaN(toTime) && !isNaN(fromTime)) {
          total += fromTime - toTime;
        }
      }
    }

    return total;
  }, [data?.segments]);

  const totalFlightDurationMins = useMemo(() => {
    if (!Array.isArray(data?.segments)) return 0;

    const totalDuration = data.segments.reduce(
      (total: number, segment: any) => total + (segment?.durationMinutes || 0),
      0
    );

    return totalDuration + layoverDuration / 1000 / 60; // convert ms → minutes
  }, [data?.segments, layoverDuration]);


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
        {/* ===== Full Flight Duration ===== */}
        {totalFlightDurationMins > 0 && (
          <div className="mt-1 flex items-center justify-start gap-1 border-[#E7E7E7] pt-3">
            <span className="text-xs font-medium text-[#353535]">
              {t('components.table.fields.total_flight_duration')}:
            </span>
            <span className="text-xs font-medium text-[#5D5D5D]">
              {minsToHoursMinutes(totalFlightDurationMins)} Hrs
            </span>
          </div>
        )}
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

          const fromTime = segment?.from?.hour || '';
          const toTime = segment?.to?.hour || '';
          const formattedFromTime = fromTime
            ? fromTime.replace(/:\d{2}(\s|$)/, '$1')
            : '';
          const formattedToTime = toTime
            ? toTime.replace(/:\d{2}(\s|$)/, '$1')
            : '';
          const currentToDate = data?.segments[index]?.to?.date;
          const nextFromDate = data?.segments[index + 1]?.from?.date;

          let layoverDuration = 0;

          if (currentToDate && nextFromDate) {
            const toTime = new Date(currentToDate).getTime();
            const fromTime = new Date(nextFromDate).getTime();

            if (!isNaN(toTime) && !isNaN(fromTime)) {
              layoverDuration = fromTime - toTime;
            }
          }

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
                  <div className="text-sm font-normal text-[#888888]">
                    {formattedFromTime}
                  </div>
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

                </div>


                <div className={`w-1/3`}>
                  <div className="text-xs font-normal text-[#888888]">
                    {t('components.table.fields.to')}
                  </div>
                  <div className="text-sm font-medium text-[#353535] lg:text-base">
                    {toCity}
                  </div>
                  <div className="text-sm font-normal text-[#888888]">
                    {formattedToTime}
                  </div>
                </div>

              </div>
              <div className="text-sm font-normal text-[#888888] flex justify-start items-center">
                <FlightDuration mins={segment?.durationMinutes || 0} />
              </div>
              {layoverDuration > 0 ? <div className="text-sm font-medium text-gray-400">
                {index !== data?.segments.length - 1 && (
                  <div className="flex items-start justify-start rounded-full bg-[#FFFFFF] flex-wrap pl-2 py-2">
                    <div className="flex items-center gap-1">
                      <div className="rtl:rotate-90">
                        <AirplaneOutline />
                      </div>
                      <div className="text-sm font-normal">
                        {t("components.table.fields.layover_in")}
                      </div>
                      <div className="text-sm font-medium capitalize">
                        {locale === "ar"
                          ? data?.segments[index + 1]?.from?.city
                            ?.labelAr
                          : data?.segments[index + 1]?.from?.city
                            ?.label},

                      </div> {" "}
                      <div className="text-sm font-medium text-gray-400 capitalize">
                        {locale === "ar"
                          ? data?.segments[index + 1]?.from?.city.country
                            ?.labelAr
                          : data?.segments[index + 1]?.from?.city.country
                            ?.label}

                      </div>

                    </div>
                    {data?.segments[index + 1]?.from?.airport ? <div className="text-sm font-medium text-gray-400 py-2">
                      {locale === "ar"
                        ? data.segments[index + 1]?.from?.airport
                          ?.nameAr
                        : data.segments[index + 1]?.from?.airport
                          ?.name}{" - "}
                      {data.segments[index + 1]?.from?.airport
                        ?.code}

                    </div> : null}
                    <div className="text-sm font-medium text-gray-400 p-2">
                      {t('components.table.fields.layover_duration')}    {minsToHoursMinutes((layoverDuration / 1000) / 60)} Hrs

                    </div>
                  </div>
                )}
              </div> : null}
            </div>
          );
        })}


    </div>
  );
}
