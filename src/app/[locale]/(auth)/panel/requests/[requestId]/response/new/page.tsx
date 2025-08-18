import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import CreateResponse from '@/components/requests/CreateResponse';

interface NewResponsePageProps {
  params: Promise<{
    requestId: string;
    locale: string;
  }>;
}
export default function NewResponsePage(props: NewResponsePageProps) {
  const params = use(props.params);

  const {
    requestId,
    locale
  } = params;

  const t = useTranslations('translations');
  return (
    <>
      <Header
        title={t('common.buttons.responseToRequest')}
        locale={locale}
        backLink={`/${locale}/panel/requests`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
        <CreateResponse requestId={requestId} locale={locale} />
      </div>
    </>
  );
}
