'use client';

import Link from 'next/link';
import React from 'react';

import { Back } from '@/components/icons';
import CreateOfferForm from '@/components/offers/CreateOffersFrom';

export default function NewOfferPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/offers`} className="">
            <Back />
          </Link>
        </div>
        <div className="">
          <p className="text-xl font-medium">Add Offers</p>
        </div>
      </div>

      <div className="w-full">
        <CreateOfferForm />
      </div>
    </div>
  );
}
