import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import { Plus } from '@/components/icons';

interface ChatPageProps {
  params: { locale: string };
}

export default function AgenciesListPage({ params: { locale } }: ChatPageProps) {
  const t = useTranslations('translations');

  return (
    <>
      <Header
        title="Chats"
        locale={locale}
        createLink="/panel/chat/new"
        buttonLabel={t('common.buttons.create')}
        buttonIcon={<Plus />}
      />
    </>
  );
}
