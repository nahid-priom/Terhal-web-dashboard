"use client";
import { useTranslations } from "next-intl";
import React, { use } from "react";

import { Header } from "@/components/common/header";
import ContactUsTable from "@/components/contact-us/ContactUsTable";

interface ContactUsListPageProps {
  params: Promise<{ locale: string }>;
}

export default function ContactUsListPage(props: ContactUsListPageProps) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");



  return (
    <>
      <Header
        title={t("pages.contact_us.title")}
        locale={locale}
      />

      <div className="w-full">
        <ContactUsTable locale={locale} />
      </div>
    </>
  );
}
