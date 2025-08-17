"use client";
import { useTranslations } from "next-intl";
import React, { use } from "react";

import BannersTable from "@/components/banners/BannersTable";
import { Header } from "@/components/common/header";
import { Plus } from "@/components/icons";

interface BannersListPageProps {
  params: Promise<{ locale: string }>;
}

export default function BannersListPage(props: BannersListPageProps) {
  const params = use(props.params);

  const {
    locale
  } = params;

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
