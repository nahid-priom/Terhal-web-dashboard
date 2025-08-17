import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import UpdateUserForm from '@/components/users/EditUserForm';
import { Header } from '@/components/common/header';

interface EditUserPageProps {
  params: Promise<{
    locale: string;
    userId: string;
  }>;
}

export default function EditUserPage(props: EditUserPageProps) {
  const params = use(props.params);

  const {
    locale,
    userId
  } = params;

  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.user.edit_user')}
        locale={locale}
        backLink={`/${locale}/panel/users/${userId}`}
        type="back"
      />
      <div className="w-full px-6 py-[28px]">
        <UpdateUserForm userId={userId} locale={locale} />
      </div>
    </>
  );
}
