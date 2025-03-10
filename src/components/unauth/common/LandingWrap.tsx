'use client';

import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { usePublicOffers } from '@/components/hooks/offers/usePublicOffer';
import Footer from '@/components/unauth/common/landing/Footer';
import HeaderSite from '@/components/unauth/common/landing/Header';
import HeroSection from '@/components/unauth/common/landing/HeroSection';
import JoinUsSection from '@/components/unauth/common/landing/JoinUsSection';
import OffersSection from '@/components/unauth/common/landing/OffersSection';

export default function LandingWrap({ locale }: { locale: string }) {
  const { offers, getOffers, loading } = usePublicOffers();
  const t = useTranslations('translations');

  useEffect(() => {
    getOffers({ page: 1, take: 4, status: 'active' });
  }, []);

  const topOffers = offers.slice(0, 4);

  return (
    <>
      <HeaderSite locale={locale} />
      <HeroSection
        titleLine1={t('landing.titleLine1')}
        titleLine2={t('landing.titleLine2')}
        description={t('landing.description')}
      />
      <OffersSection
        locale={locale}
        offers={topOffers}
        loading={loading}
        bestOfferText={t('landing.bestOffer')}
        seeMoreText={t('landing.seeMore')}
      />
      <JoinUsSection joinUsText={t('landing.joinUs')} des={t('landing.substitute')} />
      <Footer locale={locale} t={t} />
    </>
  );
}
