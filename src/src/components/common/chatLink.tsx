'use client';
import Link from 'next/link';
import React from 'react';

import { Chat } from '@/components/icons';

export default function ChatLink({ locale }: { locale: string }) {
  const role = localStorage.getItem('role');
  return (
    <>
      {role === 'agency' && (
        <Link href={`/${locale}/panel/chat`}>
          <div
            className="relative flex size-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC]"
          >
            {/* <div className="absolute right-[-3px] top-[-9px]   rounded-full border border-[#F9FAFB] bg-[#B3261E] p-1 text-xxs  text-[#FFFFFF]"> */}
            {/*  12 */}
            {/* </div> */}
            <Chat />
          </div>
        </Link>
      )}
    </>
  );
}
