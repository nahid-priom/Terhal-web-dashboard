"use client";
import { useTranslations } from "next-intl";
import React, { use } from "react";

import { Header } from "@/components/common/header";
import { Plus } from "@/components/icons";
import CategoriesTable from "@/components/categories/CategoriesTable";

interface CategoriesListPageProps {
  params: Promise<{ locale: string }>;
}

export default function CategoriesListPage(props: CategoriesListPageProps) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");


  return (
    <>
      <Header
        title={t("components.table.fields.categories")}
        locale={locale}
        createLink={"/panel/categories/new"}
        buttonLabel={t("common.buttons.create")}
        buttonIcon={<Plus />}
      />

      <div className="w-full">
        <CategoriesTable locale={locale} />
      </div>
    </>
  );
}
