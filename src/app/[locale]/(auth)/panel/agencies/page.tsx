"use client";
import { useTranslations } from "next-intl";
import React, { useEffect, useState, use } from "react";

import AgenciesTable from "@/components/agencies/AgenciesTable";
import { Header } from "@/components/common/header";
import { Plus } from "@/components/icons";

interface AgenciesListPageProps {
  params: Promise<{ locale: string }>;
}

export default function AgenciesListPage(props: AgenciesListPageProps) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");
  const [role, setRole] = useState<string>("agency");

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

  return (
    <>
      <Header
        title={t("components.table.fields.agencies")}
        locale={locale}
        createLink={role === "admin" ? "/panel/agencies/new" : undefined}
        buttonLabel={role === "admin" ? t("common.buttons.create") : undefined}
        buttonIcon={role === "admin" ? <Plus /> : undefined}
      />

      <div className="w-full">
        <AgenciesTable locale={locale} />
      </div>
    </>
  );
}
