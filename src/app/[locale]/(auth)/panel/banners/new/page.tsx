import { useTranslations } from "next-intl";
import React, { use } from "react";

import CreateBannersForm from "@/components/banners/CreateBannersForm";
import { Header } from "@/components/common/header";

interface NewBannerPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export default function NewBannerPage(props: NewBannerPageProps) {
  const params = use(props.params);

  const {
    locale
  } = params;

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
