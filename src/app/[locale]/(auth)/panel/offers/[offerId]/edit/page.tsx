'use client';

import Link from 'next/link';
import React, { useEffect } from 'react';

import { useOffers } from '@/components/hooks/offers/useOffers';
import { Back } from '@/components/icons';
import EditOfferForm from '@/components/offers/EditOfferForm';

export default function EditOfferPage({
  params: { locale, offerId },
}: {
  params: { locale: string; offerId: string };
}) {
  const { getOfferById, offer } = useOffers();

  useEffect(() => {
    getOfferById(offerId);
  }, []);
  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/offers`} className="">
            <Back />
          </Link>
        </div>
        <div className="">
          <p className="text-xl font-medium">Edit Offers</p>
        </div>
      </div>
      <div className="w-full px-6 py-[28px]">{offer && <EditOfferForm offer={offer} />}</div>
    </div>
  );
}
