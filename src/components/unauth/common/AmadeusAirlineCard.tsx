import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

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

  useEffect(() => {
    // Debug output on component mount
    console.log('AmadeusAirlineCard mounted with data:', JSON.stringify(data, null, 2));
    if (data?.segments?.[0]) {
      console.log('First segment data:', JSON.stringify(data.segments[0], null, 2));
      console.log('First segment airline:', JSON.stringify(data.segments[0].airline, null, 2));
      console.log('First segment from city RAW:', data.segments[0].from?.city);
      console.log('First segment from city JSON:', JSON.stringify(data.segments[0].from?.city, null, 2));
      console.log('First segment to city RAW:', data.segments[0].to?.city);
      console.log('First segment to city JSON:', JSON.stringify(data.segments[0].to?.city, null, 2));

      // Additional debugging for specific city data
      console.log('From city label:', data.segments[0].from?.city?.label);
      console.log('From city type:', typeof data.segments[0].from?.city);
      console.log('To city label:', data.segments[0].to?.city?.label);
      console.log('To city type:', typeof data.segments[0].to?.city);
      console.log('Airline name:', data.segments[0].airline?.name);
      console.log('Airline type:', typeof data.segments[0].airline);
      console.log('Airline logo path:',
        data.segments[0].airline?.avatar?.filePath ||
        data.segments[0].airline?.logo?.filePath ||
        data.segments[0].airline?.filePath
      );
    }
  }, [data]);

  // Try different paths for airline logo
  const airlines = data?.segments?.[0]?.airline;
  const logoPath =
    airlines?.avatar?.filePath ||
    airlines?.logo?.filePath ||
    airlines?.filePath ||
    airlines?.avatar ||
    airlines?.logo ||
    airlines?.image ||
    data?.airline?.avatar?.filePath ||
    data?.airline?.logo?.filePath ||
    data?.airline?.filePath ||
    data?.airline?.avatar ||
    data?.airline?.logo ||
    data?.airline?.image ||
    '/images/no-image-placeholder.jpg';

  const airlineName = locale === 'ar' ? airlines?.nameAr : airlines?.name;

  // Helper function to get city name regardless of data structure
  const getCityName = (cityData: any, isArabic: boolean) => {
    if (!cityData) return "Unknown";

    console.log('Getting city name for:', cityData, typeof cityData);

    // Handle string values (which could be IDs)
    if (typeof cityData === 'string') {
      return "Unknown City"; // Don't show raw IDs
    }

    // First try the direct path expected in the component
    if (isArabic && cityData.labelAr) return cityData.labelAr;
    if (!isArabic && cityData.label) return cityData.label;

    // Try alternatives if the expected format is not available
    if (isArabic) {
      return cityData.nameAr || cityData.labelAr || cityData.name || cityData.label || "Unknown";
    } else {
      return cityData.name || cityData.label || cityData.nameEn || cityData.labelEn || "Unknown";
    }
  };

  return (
    <div
      className={`mb-2 rounded-2xl border bg-[#F6F6F6] p-4 hover:cursor-pointer ${isSelected ? 'border-[#497D83] bg-[#F9FAFB]' : 'border-[#E7E7E7] '}`}
      onClick={() => onClick && onClick(data)}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-[20px] min-w-[20px]">
            {logoPath && (
              <img
                className="size-full object-contain"
                src={logoPath}
                alt={airlineName || "Airline Logo"}
                onError={(e) => {
                  console.error('Failed to load airline image:', logoPath);
                  e.currentTarget.src = '/images/no-image-placeholder.jpg';
                }}
              />
            )}
          </div>
          <div>
            <div className="text-sm font-medium text-[#353535]">
              {airlineName || "Unknown Airline"}
            </div>
            <div className="text-xs font-normal text-[#5D5D5D]">
              {data?.segments?.length || 0}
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
      {data?.segments?.map((segment: any, index: number) => (
        <div className="flex w-full items-center" key={index}>
          <div className="w-1/3">
            <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.from')}</div>
            <div className="text-sm font-medium text-[#353535] lg:text-base">
              {getCityName(segment?.from?.city, locale === 'ar')}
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
              {segment?.from?.hour}
            </div>
          </div>

          <div className="w-1/3">
            <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.to')}</div>
            <div className="text-sm font-medium text-[#353535] lg:text-base">
              {getCityName(segment?.to?.city, locale === 'ar')}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
