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
    <>
          <div
              className={cn(
                  `rounded-full w-max border border-[#FFFFFF] min-w-16  md:max-w-full bg-[#F6F6F6] text-[#5D5D5D] justify-center px-2 py-1 h-10  flex  items-center gap-2 cursor-pointer`,
                  active && 'bg-[#5F9AA5] text-white  min-w-16 ',
              )}
          >
            {image && (
                <Image
                    src={image}
                    alt="cat"
                    width={100}
                    height={100}
                    className="size-6 rounded-full bg-white object-cover"
                />
            )}
            <div className={`my-0 text-[16px] font-normal `}>{name}</div>
          </div>
    </>
  );
}
