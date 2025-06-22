import { useTranslations } from 'next-intl';
import React from 'react';

import UserDetails from '@/components/users/UserDetails';
import { Header } from '@/components/common/header';

interface UserDetailsPageProps {
  params: {
    userId: string;
    locale: string;
  };
}
export default function UserDetailsPage({
  params: { userId, locale },
}: UserDetailsPageProps) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.user.user_detail')}
        locale={locale}
        backLink={`/${locale}/panel/users`}
        type="back"
      />
      <div className="w-full bg-white px-6 py-[28px]">
        <UserDetails userId={userId} locale={locale} />
      </div>
    </>
  );
}
