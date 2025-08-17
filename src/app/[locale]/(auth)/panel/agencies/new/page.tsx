import { useTranslations } from "next-intl";
import React, { use } from "react";

import CreateAgenciesForm from "@/components/agencies/CreateAgenciesForm";
import { Header } from "@/components/common/header";

interface NewAgencyPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export default function NewAgencyPage(props: NewAgencyPageProps) {
  const params = use(props.params);

  const {
    locale
  } = params;

  const t = useTranslations("translations");
  return (
    <>
      <Header
        title={t("pages.agency.add_agencies")}
        locale={locale}
        backLink={`/${locale}/panel/agencies`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
        <CreateAgenciesForm locale={locale} />
      </div>
    </>
  );
}
