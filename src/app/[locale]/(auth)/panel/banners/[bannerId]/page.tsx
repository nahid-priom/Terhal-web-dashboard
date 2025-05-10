import { useTranslations } from 'next-intl';
import React from 'react';
import { Header } from '@/components/common/header';
import BannerDetails from '@/components/banners/BannerDetails';

interface BannerDetailsPageProps {
  params: {
    bannerId: string;
    locale: string;
  };
}
export default function BannerDetailsPage({
  params: { bannerId, locale },
}: BannerDetailsPageProps) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.agency.agency_detail')}
        locale={locale}
        backLink={`/${locale}/panel/banners`}
        type="back"
      />
      <div className="w-full bg-white px-6 py-[28px]">
        <BannerDetails bannerId={bannerId} locale={locale} />
      </div>
    </>
  );
}
