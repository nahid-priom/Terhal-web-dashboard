import Image from 'next/image';
import React from 'react';

import { cn } from '@/libs/utils';

export default function CategoryCard({
  image,
  name,
  active,
}: {
  image: string;
  name: string;
  link?: string;
  active?: boolean;
}) {
  return (
    <div
      className={cn(
        `rounded-full bg-[#F6F6F6] text-[#5D5D5D] pl-3 pr-6 h-10  flex justify-between items-center gap-3 cursor-pointer`,
        active && 'bg-[#5F9AA5] text-white',
      )}
    >
      {image && (
        <Image
          src={image}
          alt="cat"
          width={100}
          height={100}
          className="size-8 rounded-full bg-white object-contain"
        />
      )}
      <p className={`text-[16px] font-normal `}>{name}</p>
    </div>
  );
}
