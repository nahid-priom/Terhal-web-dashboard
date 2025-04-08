"use client";
import React from "react";
import { useTranslations } from 'next-intl';

import { Spinner } from "@/components/common/loading";
import { useMe } from "@/components/hooks/auth/useMe";
import RequestsTable from "@/components/requests/RequestsTable";

const Header = ({
  onChangeStatus,
  role,
}: {
  onChangeStatus: () => void;
  role: string;
}) => {
  const t = useTranslations('translations');

  return (
    <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
      <p className="text-xl font-medium">{t('pages.request.title')}</p>
      {role !== "admin" && (
        <button
          className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
          onClick={onChangeStatus}
        >
          {t('common.buttons.change_to_offline')}
        </button>
      )}
    </div>
  );
};

const OfflinePrompt = ({
  onChangeStatus,
  role,
}: {
  onChangeStatus: () => void;
  role: string;
}) => {
  const t = useTranslations('translations');

  return (
    <div className="flex h-[70vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        {role !== "admin" && (
          <button
            className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
            onClick={onChangeStatus}
          >
            {t('common.buttons.change_to_online')}
          </button>
        )}
        <div>{t('pages.request.offline_prompt')}</div>
      </div>
    </div>
  );
};

export default function RequestsListPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const { me, onUpdateUser, loading } = useMe(locale);

  const handleStatusChange = async (isOnline: boolean) => {
    if (me?.id) {
      await onUpdateUser(me.id, { isOnline });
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
      {me?.isOnline ? (
        <>
          <Header
            onChangeStatus={() => handleStatusChange(false)}
            role={me?.role || ""}
          />
          <div className="w-full">
            <RequestsTable locale={locale} />
          </div>
        </>
      ) : (
        <OfflinePrompt
          onChangeStatus={() => handleStatusChange(true)}
          role={me?.role || ""}
        />
      )}
    </div>
  );
}
