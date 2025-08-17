import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import UserDetails from '@/components/users/UserDetails';
import { Header } from '@/components/common/header';

interface UserDetailsPageProps {
  params: Promise<{
    userId: string;
    locale: string;
  }>;
}
export default function UserDetailsPage(props: UserDetailsPageProps) {
  const params = use(props.params);

  const {
    userId,
    locale
  } = params;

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
