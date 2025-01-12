import Link from 'next/link';

import OfferCard from '@/components/unauth/common/OfferCard';

interface OffersSectionProps {
  locale: string;
  offers: any[];
  loading: boolean;
  bestOfferText: string;
  seeMoreText: string;
}

export default function OffersSection({ locale, offers, loading, bestOfferText, seeMoreText }: OffersSectionProps) {
  return (
    <div className="offer-section relative overflow-hidden">
      <div className="container mx-auto px-5 py-20 lg:px-0">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-3xl font-bold">{bestOfferText}</h2>
          <Link href={`${locale}/offers`} className="text-sm hover:cursor-pointer">
            {seeMoreText}
          </Link>
        </div>
        <div className="flex flex-col gap-3 lg:flex-row">
          {loading
            ? Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-[504px] w-full rounded-xl bg-gray-200" />
              ))
            : offers.map(offer => <OfferCard key={offer.id} offer={offer} locale={locale} />)}
        </div>
      </div>
    </div>
  );
}
