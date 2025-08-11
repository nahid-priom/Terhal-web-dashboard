"use client";

import React from 'react';

import HeroSection from '@/components/unauth/common/landing/HeroSection';
import OffersSection from '@/components/unauth/common/landing/OffersSection';
import HowItWorksSection from '@/components/unauth/common/landing/HowItWorksSection';
import WhyChooseSection from '@/components/unauth/common/landing/WhyChooseSection';
import FAQSection from '@/components/unauth/common/landing/FAQSection';
import DownloadCTASection from '@/components/unauth/common/landing/DownloadCTASection';

export default function LandingWrap({ locale }: { locale: string }) {

  return (
    <div className=''>
      <HeroSection />
      <OffersSection locale={locale} />
      <HowItWorksSection />
      <WhyChooseSection />
      <FAQSection />
      <DownloadCTASection />

    </div>
  );
}
