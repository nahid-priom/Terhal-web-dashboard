import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import UpdateBannersForm from '@/components/banners/EditBannersForm';
import { Header } from '@/components/common/header';

interface EditBannerPageProps {
  params: Promise<{
    locale: string;
    bannerId: string;
  }>;
}

export default function EditBannerPage(props: EditBannerPageProps) {
  const params = use(props.params);

  const {
    locale,
    bannerId
  } = params;

  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.banner.edit_banner')}
        locale={locale}
        backLink={`/${locale}/panel/banners/${bannerId}`}
        type="back"
      />
      <div className="w-full px-6 py-[28px]">
        <UpdateBannersForm bannerId={bannerId} locale={locale} />
      </div>
    </>
  );
}
