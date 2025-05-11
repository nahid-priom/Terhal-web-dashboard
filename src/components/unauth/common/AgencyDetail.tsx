'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import { WhatsappShareButton } from 'react-share';

import { usePublicAgency } from '@/components/hooks/agencies';
import { Left, Share } from '@/components/icons';
import OffersWrap from '@/components/unauth/common/OffersWrap';

interface AgencyDetailProps {
  agencyId: string;
  locale: string;
  offerId?: string;
}

export default function AgencyDetail({ agencyId, locale, offerId }: AgencyDetailProps) {
  const { data: agency } = usePublicAgency(agencyId);

  const router = useRouter();
  const DEFAULT_IMAGE = '/images/no-image-placeholder.jpg';

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;

  return (
    <div>
      <div className="relative">
        <div
          className="absolute z-[-2] h-[250px] w-full bg-cover bg-center before:absolute before:inset-0 before:z-[-1] before:bg-black/50 before:content-[''] lg:h-[300px]"
          style={{ backgroundImage: `url('${agency?.banner.filePath || DEFAULT_IMAGE}')` }}
        >
          <div className="z-10 flex h-full items-start justify-between p-5">
            <div className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]">
              <div
                className="text-white rtl:rotate-180"
                onClick={() => router.push(`/${locale}/offers/${offerId}`)}
              >
                <Left />
              </div>
            </div>
            <div className="flex size-11 items-center justify-center rounded-full border-2 border-[rgba(255,255,255,0.2)] bg-[rgba(0,0,0,0.4)] p-2 backdrop-blur-[20px]">
              <WhatsappShareButton url={currentUrl}>
                <Share />
              </WhatsappShareButton>
            </div>
          </div>
        </div>
        <div className="absolute top-[225px] w-full rounded-t-2xl py-5 lg:top-[275px] lg:p-5" style={{ background: '#fff' }}>
          <div className="relative">
            <div className="mx-4 flex flex-col gap-3 md:mx-10 lg:flex-row">
              <div className="size-20 min-w-20 rounded-full shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                <img className="size-full rounded-full" alt="agency avatart" src={agency?.avatar || DEFAULT_IMAGE} />
              </div>

              <div>
                <div className="text-2xl font-semibold">{agency?.agencyName}</div>
                <div className="text-base font-normal">{agency?.description}</div>
              </div>
            </div>

            <div className="my-4 h-px w-full bg-[rgba(246,246,246,1)]"></div>
          </div>

          <div className="relative">
            <OffersWrap agency={agencyId} locale={locale} />
          </div>
        </div>


      </div>
    </div>
  );
}
