import Link from 'next/link';
import React from 'react';

import AgencyDetails from '@/components/agencies/AgencyDetails';
import { Back } from '@/components/icons';

export default function AgencyDetailsPage({
  params: { agencyId, locale },
}: {
  params: { agencyId: string; locale: string };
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
          <p className="text-xl font-medium">Offer detail</p>
        </div>
      </div>

      <div className="w-full">
        <AgencyDetails agencyId={agencyId} locale={locale} />
      </div>
    </div>
  );
}
