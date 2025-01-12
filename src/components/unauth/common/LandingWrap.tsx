'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';

import { useOffers } from '@/components/hooks/offers/useOffers';
import Footer from '@/components/unauth/common/landing/Footer';
import HeroSection from '@/components/unauth/common/landing/HeroSection';
import JoinUsSection from '@/components/unauth/common/landing/JoinUsSection';
import OffersSection from '@/components/unauth/common/landing/OffersSection';

export default function LandingWrap({ locale }: { locale: string }) {
  const { offers, getOffers, loading } = useOffers();
  const l = useTranslations('Landing');

  useEffect(() => {
    getOffers({ page: 1, take: 4 });
  }, []);

  const topOffers = offers.slice(0, 4);

  return (
    <>
      <HeroSection titleLine1={l('titleLine1')} titleLine2={l('titleLine2')} description={l('description')} />
      <OffersSection
        locale={locale}
        offers={topOffers}
        loading={loading}
        bestOfferText={l('bestOffer')}
        seeMoreText={l('seeMore')}
      />
      <JoinUsSection joinUsText={l('joinUs')} />
      <Footer locale={locale} l={l} />
    </>
  );
}
