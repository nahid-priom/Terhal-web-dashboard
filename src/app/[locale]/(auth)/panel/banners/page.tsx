"use client";
import { useTranslations } from "next-intl";
import React from "react";

import BannersTable from "@/components/banners/BannersTable";
import { Header } from "@/components/common/header";
import { Plus } from "@/components/icons";

interface BannersListPageProps {
  params: { locale: string };
}

export default function BannersListPage({
  params: { locale },
}: BannersListPageProps) {
  const t = useTranslations("translations");


  return (
    <>
      <Header
        title={t("components.table.fields.banners")}
        locale={locale}
        createLink={"/panel/banners/new"}
        buttonLabel={t("common.buttons.create")}
        buttonIcon={<Plus />}
      />

      <div className="w-full">
        <BannersTable locale={locale} />
      </div>
    </>
  );
}
