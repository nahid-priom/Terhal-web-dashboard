import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';

export default function RequestCard() {
  const t = useTranslations('Request');

  return (
    <div className="flex flex-col items-center rounded-xl bg-[#F9FAFB] px-5 py-3 lg:flex-row">
      <div className="flex w-full gap-4">
        <div className="size-14 min-h-14 min-w-14 rounded-full bg-gray-800">

        </div>
        <div>
          <div className="text-lg font-semibold text-[#344054]">Olivia Rhye</div>
          <div className="flex items-center gap-2">
            <div className="text-base font-medium text-[#667085]">Kuwait</div>
            <div className="rtl:rotate-180">
              <ArrowRight />
            </div>
            <div className="text-base font-medium text-[#667085]">Italy</div>
          </div>
        </div>
      </div>
      <div className="mx-5 hidden h-[112px] w-px bg-[#E4E7EC] lg:block"></div>
      <div className="mt-4 w-full lg:mt-0">
        <div className="mb-3.5 flex  items-center gap-3">
          <div>
            <div className="text-base font-medium text-[#1A1A1E]">KW</div>
            <div className="text-base font-normal text-[#51525C]">Kuwait</div>
          </div>
          <div className="rtl:rotate-180">
            <ArrowRight />
          </div>
          <div>
            <div className="text-base font-medium text-[#1A1A1E]">ITLY</div>
            <div className="text-base font-normal text-[#51525C]">Italy</div>
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:flex-row">
          <div>
            <div className="mb-0.5 text-base font-normal text-[#70707B]">{t('startDate')}</div>
            <div className="text-base font-medium text-[#3F3F46]">aug 20,2024</div>
          </div>
          <div>
            <div className="mb-0.5 text-base font-normal text-[#70707B]">{t('endDate')}</div>
            <div className="text-base font-medium text-[#3F3F46]">aug 4,2024</div>
          </div>
          <div>
            <div className="mb-0.5 text-base font-normal text-[#70707B]">{t('numberOfTravelers')}</div>
            <div className="text-base font-medium text-[#3F3F46]">2 adul, 1 children</div>
          </div>
        </div>
      </div>
    </div>
  );
}
