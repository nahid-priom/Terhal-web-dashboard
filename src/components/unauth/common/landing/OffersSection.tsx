import * as React from 'react';

import OfferCard from '@/components/unauth/common/landing/OfferCard';
import { usePublicOffers } from '@/components/hooks/offers/usePublicOffer';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export default function OffersSection({ locale }: { locale: string }) {
  const { offers, loading, getOffers } = usePublicOffers();
  const t = useTranslations('translations');
  React.useEffect(() => {
    // Ensure this section fetches its own data
    getOffers({ page: 1, take: 3, status: 'active' });
  }, []);

  return (
    <section id="offers" className="py-8 sm:py-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <div
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
              style={{ animation: 'slideUp .6s ease-out both' }}
            >
              {t('landing.browseOffers')}
            </div>
            <div
              className="mt-1 text-sm text-slate-600"
              style={{ animation: 'fadeIn .6s ease-out both', animationDelay: '.1s' as unknown as string }}
            >
              {t('landing.browseOffersDescription')}
            </div>
          </div>
          <Link
            href={`/${locale}/offers`}
            className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-slate-900 hover:text-slate-700 transition-colors"
          >
            {t('landing.exploreHowItWorks')}
            <div className='rtl:rotate-180'>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </div>
          </Link>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={`offer-skeleton-${idx}`}
                className="rounded-xl overflow-hidden bg-white ring-1 ring-slate-900/10 shadow-sm"
                style={{ animation: 'fadeIn .7s ease-out both', animationDelay: `${idx * 0.05}s` }}
              >
                <div className="relative aspect-[16/10] bg-gray-200" />
                <div className="p-4">
                  <div className="h-4 w-1/2 bg-gray-200 rounded" />
                  <div className="mt-2 h-3 w-2/3 bg-gray-100 rounded" />
                </div>
              </div>
            ))
            : offers?.slice(0, 3).map((offer: any, idx: number) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                locale={locale}
                style={{ animation: 'fadeIn .7s ease-out both', animationDelay: `${idx * 0.05}s` }}
              />
            ))}
        </div>
      </div>
    </section>
  );
}
