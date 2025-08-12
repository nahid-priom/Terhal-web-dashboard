import * as React from 'react';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

import OfferCard from '@/components/unauth/common/landing/OfferCard';
import { usePublicOffers } from '@/components/hooks/offers/usePublicOffer';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export default function OffersSection({ locale }: { locale: string }) {
  const { offers, loading, getOffers } = usePublicOffers();
  const t = useTranslations('translations');
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  React.useEffect(() => {
    if (isInView) {
      getOffers({ page: 1, take: 3, status: 'active' });
    }
  }, [isInView]);

  return (
    <section id="offers" className="py-8 sm:py-10">
      <div ref={sectionRef} className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
            >
              {t('landing.browseOffers')}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
              className="mt-1 text-sm text-slate-600"
            >
              {t('landing.browseOffersDescription')}
            </motion.div>
          </div>
          <Link
            href={`/${locale}/offers`}
            className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-slate-900 hover:text-slate-700 transition-colors"
          >
            {t('components.table.fields.see_all')}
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
              <motion.div
                key={`offer-skeleton-${idx}`}
                initial={{ opacity: 0, y: 12 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="rounded-xl overflow-hidden bg-white ring-1 ring-slate-900/10 shadow-sm"
              >
                <div className="relative aspect-[16/10] bg-gray-200" />
                <div className="p-4">
                  <div className="h-4 w-1/2 bg-gray-200 rounded" />
                  <div className="mt-2 h-3 w-2/3 bg-gray-100 rounded" />
                </div>
              </motion.div>
            ))
            : offers?.slice(0, 3).map((offer: any, idx: number) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 16 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <OfferCard
                  offer={offer}
                  locale={locale}
                />
              </motion.div>
            ))}
        </div>
      </div>
    </section>
  );
}
