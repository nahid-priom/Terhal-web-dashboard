import Link from 'next/link';
import React from 'react';

import CreateAgenciesForm from '@/components/agencies/CreateAgenciesForm';
import { Back } from '@/components/icons';

export default function NewOfferPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="cursor-pointer">
          <Link href={`/${locale}/panel/agencies`} className="">
            <Back />
          </Link>
        </div>
        <div className="">
          <p className="text-xl font-medium">Add agencies</p>
        </div>
      </div>
      <div className="w-full">
        <CreateAgenciesForm props={locale} />
      </div>
    </div>
  );
}
