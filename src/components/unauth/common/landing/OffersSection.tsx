import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import { useRef } from 'react';

import OfferCard from '@/components/unauth/common/OfferCard';

interface OffersSectionProps {
  locale: string;
  offers: any[];
  loading: boolean;
  bestOfferText: string;
  seeMoreText: string;
}

export default function OffersSection({ locale, offers, loading, bestOfferText, seeMoreText }: OffersSectionProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' }); // ✅ Runs only once

  return (
    <div ref={ref} className="offer-section relative overflow-hidden">
      <div className="container mx-auto px-5 py-20 lg:px-0">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="mb-4 flex items-center justify-between"
        >
          <h2 className="text-3xl font-bold">{bestOfferText}</h2>
          <motion.div
            whileHover={{ scale: 1.05, opacity: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <Link href={`${locale}/offers`} className="text-sm hover:cursor-pointer">
              {seeMoreText}
            </Link>
          </motion.div>
        </motion.div>

        {/* Offer Cards Section (Animate Row) */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="flex flex-col gap-3 md:flex-row"
        >
          {loading
            ? Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-[504px] w-full rounded-xl bg-gray-200" />
            ))
            : offers.map(offer => (
              <OfferCard key={offer.id} offer={offer} locale={locale} />
            ))}
        </motion.div>
      </div>
    </div>
  );
}
