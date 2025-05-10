"use client";
import { useTranslations } from "next-intl";
import React from "react";

import { Header } from "@/components/common/header";
import NotificationsTable from "@/components/notifications/NotificationsTable";

interface NotificationsListPageProps {
  params: { locale: string };
}

export default function NotificationsListPage({
  params: { locale },
}: NotificationsListPageProps) {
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
