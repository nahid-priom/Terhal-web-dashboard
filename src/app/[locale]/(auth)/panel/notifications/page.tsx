"use client";
import { useTranslations } from "next-intl";
import React, { use } from "react";

import { Header } from "@/components/common/header";
import NotificationsTable from "@/components/notifications/NotificationsTable";

interface NotificationsListPageProps {
  params: Promise<{ locale: string }>;
}

export default function NotificationsListPage(props: NotificationsListPageProps) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");


  return (
    <>
      <Header
        title={t("components.table.fields.notifications")}
        locale={locale}
      />

      <div className="w-full">
        <NotificationsTable locale={locale} />
      </div>
    </>
  );
}
