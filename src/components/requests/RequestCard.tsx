import { ArrowRight } from 'lucide-react';
import React from 'react';

export default function RequestCard() {
  return (
    <div className="flex items-center rounded-xl bg-[#F9FAFB] px-5 py-3">
      <div className="flex gap-4">
        <div className="size-14 min-h-14 min-w-14 rounded-full bg-gray-800">

        </div>
        <div>
          <div className="text-lg font-semibold text-[#344054]">Olivia Rhye</div>
          <div className="flex items-center gap-2">
            <div className="text-base font-medium text-[#667085]">Kuwait</div>
            <ArrowRight />
            <div className="text-base font-medium text-[#667085]">Italy</div>
          </div>
        </div>
      </div>
      <div className="mx-5 h-[112px] w-px bg-[#E4E7EC]"></div>
      <div>
        <div className="mb-3.5 flex items-center gap-3">
          <div>
            <div className="text-base font-medium text-[#1A1A1E]">KW</div>
            <div className="text-base font-normal text-[#51525C]">Kuwait</div>
          </div>
          <ArrowRight />
          <div>
            <div className="text-base font-medium text-[#1A1A1E]">ITLY</div>
            <div className="text-base font-normal text-[#51525C]">Italy</div>
          </div>
        </div>
        <div className="flex gap-4">
          <div>
            <div className="mb-0.5 text-base font-normal text-[#70707B]">Start date</div>
            <div className="text-base font-medium text-[#3F3F46]">aug 20,2024</div>
          </div>
          <div>
            <div className="mb-0.5 text-base font-normal text-[#70707B]">End date</div>
            <div className="text-base font-medium text-[#3F3F46]">aug 4,2024</div>
          </div>
          <div>
            <div className="mb-0.5 text-base font-normal text-[#70707B]">number of travelers</div>
            <div className="text-base font-medium text-[#3F3F46]">2 adul, 1 children</div>
          </div>
        </div>
      </div>
    </div>
  );
}
