'use client';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/common/button';
import { Spinner } from '@/components/common/loading';
import { useMe } from '@/components/hooks/auth/useMe';
import RequestsTable from '@/components/requests/RequestsTable';

export default function RequestsListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('translations');
  const { me, onUpdateUser, loading } = useMe(locale);

  const handleChangeToOnline = async () => {
    if (me?.id) {
      await onUpdateUser(me.id, { isOnline: true });
    }
  };

  const handleChangeToOffline = async () => {
    if (me?.id) {
      await onUpdateUser(me.id, { isOnline: false });
    }
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      {me?.isOnline
        ? (
            <>
              <div className="flex  w-full items-center justify-between bg-primary-hover px-6 py-4">
                <p className="text-xl font-medium text-text-primary-900">{t('pages.request.title')}</p>
                <Button
                  variant="default"
                  onClick={handleChangeToOffline}
                >
                  Change to Offline
                </Button>
              </div>
              <div className="w-full">
                <RequestsTable locale={locale} />
              </div>
            </>
          )
        : (
            <div className="flex h-[70vh] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Button
                  variant="default"
                  onClick={handleChangeToOnline}
                >
                  Change to Online
                </Button>
                <p>To see the request you should be online</p>
              </div>
            </div>
          )}
    </div>
  );
}
