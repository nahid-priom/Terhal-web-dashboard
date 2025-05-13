import { useTranslations } from "next-intl";
import React from "react";

import CreateBannersForm from "@/components/banners/CreateBannersForm";
import { Header } from "@/components/common/header";

interface NewBannerPageProps {
  params: {
    locale: string;
  };
}

export default function NewBannerPage({
  params: { locale },
}: NewBannerPageProps) {
  const t = useTranslations("translations");
  return (
    <>
      <Header
        title={t("pages.banner.add_banner")}
        locale={locale}
        backLink={`/${locale}/panel/banners`}
        type="back"
      />

      <div className="w-full px-6 py-[28px]">
        <CreateBannersForm locale={locale} />
      </div>
    </>
  );
}
