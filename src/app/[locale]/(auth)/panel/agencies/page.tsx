import Link from 'next/link';
import React from 'react';

import AgenciesTable from '@/components/agencies/AgenciesTable';
import { Button } from '@/components/common/button';
import { Plus } from '@/components/icons';

export default function AgenciesListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  return (
    <div>
      <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
        <div className="">
          <p className="text-xl font-medium">Agencies</p>
        </div>
        <Button className="cursor-pointer rounded-[12px] bg-7cb-500 text-white">
          <Link
            href="/ar/panel/agencies/new"
            className="flex items-center justify-between gap-1"
          >
            <p className="">Create</p>
            <div className="flex flex-col items-center justify-center [&>svg]:pl-2 [&>svg]:pt-1">
              <Plus />
            </div>
          </Link>
        </Button>
      </div>
      <div className="w-full">
        <AgenciesTable locale={locale} />
      </div>

    </div>
  );
}
