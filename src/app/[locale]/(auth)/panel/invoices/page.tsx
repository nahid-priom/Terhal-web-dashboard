"use client";

import { useTranslations } from "next-intl";
import React, { useState, useEffect, use } from "react";

import { Header } from "@/components/common/header";
import PaymentsTable from "@/components/payments/PaymentsTable";
import useAuthStore from "@/store/authStore";

export default function InvoicesListPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");
  const { agencyBalance } = useAuthStore();
  const [role, setRole] = useState<string>("agency");

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

  return (
    <>
      <Header
        title={t("pages.invoice.title")}
        locale={locale}
        extraContent={
          role === "agency" ? (
            <div className="flex items-center justify-end gap-2">
              <span className="text-sm font-bold">
                {t("pages.invoice.wallet")}
              </span>
              <div className="rounded-lg bg-gray-200 p-2 text-xl font-semibold">
                {agencyBalance}
              </div>
              <span className="text-sm font-semibold">
                {t("pages.invoice.kw")}
              </span>
            </div>
          ) : null
        }
      />

      <div className="w-full">
        <PaymentsTable locale={locale} />
      </div>
    </>
  );
}
