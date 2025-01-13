import React from 'react';

export default function AmenityCard({
  title,
  titleAr,
  icon,
  locale,
}: {
  title: string;
  titleAr: string;
  icon: string;
  locale: string;
}) {
  return (
    <>
      <div
        key={title}
        className="flex items-center gap-2 rounded-full border border-[#E7E7E7] bg-[#F6F6F6] px-3 py-2"
      >
        <div className="size-4">
          <img className="size-full object-cover" src={icon} alt="" />
        </div>
        <div className="text-sm font-normal text-[#3D3D3D]">
          {locale === 'ar' ? titleAr : title}
        </div>
      </div>
    </>
  );
}
