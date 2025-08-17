import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import EditResponseForm from '@/components/requests/EditResponseForm';

interface EditResponsePageProps {
  params: Promise<{
    locale: string;
    responseId: string;
    requestId: string;
  }>;
}

export default function EditResponsePage(props: EditResponsePageProps) {
  const params = use(props.params);

  const {
    locale,
    responseId,
    requestId
  } = params;

  const t = useTranslations('translations');

  return (
    <>
      <Header
        title={t('pages.offer.edit_offer')}
        locale={locale}
        backLink={`/${locale}/panel/requests/${requestId}`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
        <EditResponseForm responseId={responseId} locale={locale} requestId={requestId} />
      </div>
    </>
  );
}
