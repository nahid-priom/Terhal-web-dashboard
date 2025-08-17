import { useTranslations } from 'next-intl';
import React, { use } from 'react';
import { Header } from '@/components/common/header';
import BannerDetails from '@/components/banners/BannerDetails';

interface BannerDetailsPageProps {
  params: Promise<{
    bannerId: string;
    locale: string;
  }>;
}
export default function BannerDetailsPage(props: BannerDetailsPageProps) {
  const params = use(props.params);

  const {
    bannerId,
    locale
  } = params;

  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.banner.banner_detail')}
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
