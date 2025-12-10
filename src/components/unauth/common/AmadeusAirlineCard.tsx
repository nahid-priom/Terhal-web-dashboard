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

  // AIRLINE INFO - Handle different airline data structures
  let airlineName = "Unknown Airline";
  let logoPath = '/images/no-image-placeholder.jpg';

  // Get airline info from segments first (preferred)
  const segmentAirline = data?.segments?.[0]?.airline;

  // Then fallback to direct airline property
  const directAirline = data?.airline;

  // Handle object-based airline (preferred)
  if (segmentAirline && typeof segmentAirline === 'object' && !Array.isArray(segmentAirline)) {
    airlineName = locale === 'ar' ? segmentAirline.nameAr || segmentAirline.name : segmentAirline.name;
    logoPath = segmentAirline.avatar || segmentAirline.logo || '/images/no-image-placeholder.jpg';
  }
  // Handle direct airline object
  else if (directAirline && typeof directAirline === 'object' && !Array.isArray(directAirline)) {
    airlineName = locale === 'ar' ? directAirline.nameAr || directAirline.name : directAirline.name;
    logoPath = directAirline.avatar || directAirline.logo || '/images/no-image-placeholder.jpg';
  }
  // Handle string airline reference
  else if (typeof segmentAirline === 'string') {
    airlineName = segmentAirline;
  }
  else if (typeof directAirline === 'string') {
    airlineName = directAirline;
  }

  // Function to extract city name safely from any data structure
  const getCityName = (cityData: any): string => {
    // Handle undefined/null
    if (!cityData) return "Unknown";

    // Handle plain string (assuming it's a direct name)
    if (typeof cityData === 'string') {
      return cityData;
    }

    // Handle city as an object with various possible structures
    if (typeof cityData === 'object' && !Array.isArray(cityData)) {
      // Arabic localization
      if (locale === 'ar') {
        if (cityData.labelAr) return cityData.labelAr;
      }
      else {
        if (cityData.label) return cityData.label;
      }

      // If it's an object but we couldn't find a name key, 
      // try to use the first string value as a last resort
      for (const key in cityData) {
        if (typeof cityData[key] === 'string') {
          return cityData[key];
        }
      }
    }

    // Last resort fallback
    return "Unknown";
  };

  // Get luggage information
  const luggage = data?.luggage ?? data?.baggage ?? data?.segments?.[0]?.luggageKG ?? '';

  // Get pieces information
  const pieces = data?.pieces || data?.segments?.[0]?.pieces || 0;
  // Get carry-on pieces information
  const carryOnPieces = data?.carryOnPieces || 0;

  return (
    <div
      className={`mb-2 rounded-2xl border bg-[#F6F6F6] p-4 hover:cursor-pointer ${isSelected ? 'border-[#497D83] bg-[#F9FAFB]' : 'border-[#E7E7E7] '}`}
      onClick={() => onClick && onClick(data)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-[20px] min-w-[20px]">
            <img
              className="size-full object-contain"
              src={logoPath}
              alt={airlineName}
              onError={(e) => {
                e.currentTarget.src = '/images/no-image-placeholder.jpg';
              }}
            />
          </div>
          <div>
            <div className="text-sm font-medium text-[#353535]">
              {airlineName}
            </div>
            <div className="text-xs font-normal text-[#5D5D5D]">
              {data?.segments?.length || 0}
              {' '}
              {t('components.table.fields.layovers')}
            </div>
          </div>
        </div>
      </div>

      <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        {data?.class && (
          <div className="flex items-center gap-1">
            <span className="text-xs font-medium text-[#353535]">{t('components.table.fields.flight_type')}:</span>
            <span className="text-xs text-[#5D5D5D] uppercase">
              <div className="text-sm font-medium text-[#353535]">
                {data?.class === "economy"
                  ? `${t("components.table.fields.economy")}`
                  : data?.class === "premium_economy"
                    ? `${t("components.table.fields.premium_economy")}`
                    : data?.class === "business"
                      ? `${t("components.table.fields.business")}`
                      : data?.class === "first_class"
                        ? `${t("components.table.fields.first_class")}`
                        : data?.class}
              </div>
            </span>
          </div>
        )}

        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-[#353535]">{t('components.table.fields.luggage_count')} (kg): </span>
          <span className="text-xs text-[#5D5D5D]">
            {luggage !== undefined && luggage !== null
              ? (typeof luggage === 'number' ? `${luggage}` : luggage)
              : (data?.segments?.[0]?.luggageKG ?? '0')}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-[#353535]">{t('components.table.fields.pieces')}: </span>
          <span className="text-xs text-[#5D5D5D]">
            {pieces ? pieces : data?.segments?.[0]?.pieces || 0}
          </span>
        </div >
        <div className="flex items-center gap-1">
          <span className="text-xs font-medium text-[#353535]">{t('components.table.fields.carry_on')}: </span>
          <span className="text-xs text-[#5D5D5D]">
            {carryOnPieces ? carryOnPieces : data?.segments?.[0]?.carryOnPieces || 0}
          </span>
        </div >

      </div >

      {
        Array.isArray(data?.segments) && data.segments.map((segment: any, index: number) => {
          // Get from and to cities using the helper function
          const fromCity = getCityName(segment?.from?.city);
          const toCity = getCityName(segment?.to?.city);
          const time = segment?.from?.hour;
          const formattedTime = time.replace(/:\d{2}(\s|$)/, '$1');


          return (
            <div className="flex w-full items-center" key={index}>
              <div className="w-1/3">
                <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.from')}</div>
                <div className="text-sm font-medium text-[#353535] lg:text-base">
                  {fromCity}
                </div>
              </div>

              <div className="relative w-2/3">
                <div className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                          after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
                >
                  {locale === 'ar' ? <div className="rtl:rotate-180">
                    <Airplane />
                  </div> : <Airplane />}
                </div>
                <div className="text-center text-sm font-normal text-[#888888]">
                  {formattedTime || ""}
                </div>
              </div>

              <div className="w-1/3">
                <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.to')}</div>
                <div className="text-sm font-medium text-[#353535] lg:text-base">
                  {toCity}
                </div>
              </div>
            </div>
          );
        })
      }
    </div >
  );
}