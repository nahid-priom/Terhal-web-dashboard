"use client";

import { useTranslations } from "next-intl";
import React, { use } from "react";

import { Header } from "@/components/common/header";
import BookingsTable from "@/components/payments/BookingsTable";

export default function BookingsListPage(
  props: {
    params: Promise<{ locale: string }>;
  }
) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");



  return (
    <>
      <Header
        title={t("pages.bookings.title")}
        locale={locale}
      />

      <div className="w-full">
        <BookingsTable locale={locale} />
      </div>
    </>
  );
}
