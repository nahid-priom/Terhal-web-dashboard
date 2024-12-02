'use client';
import Link from 'next/link';
import React, { useEffect } from 'react';

import UpdateAgenciesForm from '@/components/agencies/EditAgencisForm';
import { useAgency } from '@/components/hooks/agencies/useAgency';
import { Back } from '@/components/icons';

export default function EditAgencyPage({
  params: { locale, agencyId },
}: {
  params: { locale: string; agencyId: string };
}) {
  const { getAgency, agency } = useAgency();

  useEffect(() => {
    getAgency(agencyId);
  }, []);

  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/agencies`} className="">
            <Back />
          </Link>

        </div>
        <div className="">
          <p className="text-xl font-medium">Edit agencies</p>
        </div>
      </div>
      <div className="w-full">
        {agency && <UpdateAgenciesForm agency={agency} locale={locale} />}
      </div>
    </div>
  );
}
