'use client';

import { useTranslations } from 'next-intl';
import React, { useCallback } from 'react';

import { Button } from '@/components/common/button';
import { Header } from '@/components/common/header';
import { Spinner } from '@/components/common/loading';
import { useMe } from '@/components/hooks/auth/useMe';
import RequestsTable from '@/components/requests/RequestsTable';

interface RequestsListPageProps {
  params: {
    locale: string;
  };
}

interface OnlineStateProps {
  t: any;
  handleChangeToOffline: () => void;
  locale: string;
}

const OnlineState = ({ t, handleChangeToOffline, locale }: OnlineStateProps) => (
  <>
    <Header
      title={t('pages.request.title')}
      locale={locale}
      buttonLabel=" Change to Offline"
      onButtonClick={handleChangeToOffline}
    />

    <div className="w-full">
      <RequestsTable locale={locale} />
    </div>
  </>
);

interface OfflineStateProps {
  t: any;
  handleChangeToOnline: () => void;
}

const OfflineState = ({ t, handleChangeToOnline }: OfflineStateProps) => (
  <div className="flex h-[70vh] items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <Button variant="default" onClick={handleChangeToOnline}>
        Change to Online
      </Button>
      <p>{t('pages.request.offline_message')}</p>
    </div>
  </div>
);

const debounce = <T extends (...args: any[]) => any>(func: T, delay: number) => {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>): void => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
};

export default function RequestsListPage({ params: { locale } }: RequestsListPageProps) {
  const t = useTranslations('translations');
  const { me, onUpdateUser, loading } = useMe(locale);

  const handleChangeToOnline = useCallback(
    debounce(async () => {
      if (me?.id) {
        await onUpdateUser(me.id, { isOnline: true });
      }
    }, 300),
    [me, onUpdateUser],
  );

  const handleChangeToOffline = useCallback(
    debounce(async () => {
      if (me?.id) {
        await onUpdateUser(me.id, { isOnline: false });
      }
    }, 300),
    [me, onUpdateUser],
  );

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!me) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <p>User not found</p>
      </div>
    );
  }

  return (
    <div>
      {me.isOnline
        ? (
            <OnlineState t={t} handleChangeToOffline={handleChangeToOffline} locale={locale} />
          )
        : (
            <OfflineState t={t} handleChangeToOnline={handleChangeToOnline} />
          )}
    </div>
  );
}
