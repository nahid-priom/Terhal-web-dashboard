"use client";
import React, { use } from "react";
import { useTranslations } from 'next-intl';

import { Spinner } from "@/components/common/loading";
import { useMe } from "@/components/hooks/auth/useMe";
import RequestsTable from "@/components/requests/RequestsTable";

const Header = ({
  onChangeStatus,
  role,
  isOnline
}: {
  onChangeStatus: () => void;
  role: string;
  isOnline: boolean;
}) => {
  const t = useTranslations('translations');

  return (
    <div className="flex h-[62px] w-full items-center justify-between bg-[#F9FAFB] px-3">
      <p className="text-xl font-medium">{t('pages.request.title')}</p>
      {role !== "admin" && status && (
        <button
          className="rounded-xl bg-[#5E9EA6] px-4 py-2.5 text-base font-medium text-white"
          onClick={onChangeStatus}
        >
          {isOnline == true ? t('common.buttons.change_to_offline') : t('common.buttons.change_to_online')}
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

export default function RequestsListPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = use(props.params);

  const {
    locale
  } = params;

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

      <>
        <Header
          onChangeStatus={() => handleStatusChange(!me?.isOnline)}
          role={me?.role || ""}
          isOnline={me?.isOnline ?? false}
        />
        <div className="w-full">
          <RequestsTable locale={locale} />
        </div>
      </>

    </div>
  );
}
