'use client';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Spinner } from '@/components/common/loading';
import { useMe } from '@/components/hooks/auth/useMe';
import RequestsTable from '@/components/requests/RequestsTable';

export default function RequestsListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations('Request');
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
              <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
                <p className="text-xl font-medium">{t('requests')}</p>
                <button
                  className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
                  onClick={handleChangeToOffline}
                >
                  Change to Offline
                </button>
              </div>
              <div className="w-full">
                <RequestsTable locale={locale} />
              </div>
            </>
          )
        : (
            <div className="flex h-[70vh] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <button
                  className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
                  onClick={handleChangeToOnline}
                >
                  Change to Online
                </button>
                <div>To see the request you should be online</div>
              </div>
            </div>
          )}
    </div>
  );
}
