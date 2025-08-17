import React, { use } from "react";

import { Header } from "@/components/common/header";
import CreateAgenciesSubscriptionForm from "@/components/subscriptions/CreateSubscriptionsForm";
import { useTranslations } from "next-intl";

interface AgencySubscriptionPageProps {
  params: Promise<{
    agencyId: string;
    locale: string;
  }>;
}
export default function AgencySubscriptionPage(props: AgencySubscriptionPageProps) {
  const params = use(props.params);

  const {
    agencyId,
    locale
  } = params;

  const t = useTranslations();

  return (
    <>
      <Header
        title={t("translations.pages.agency.agency_subscription")}
        locale={locale}
        backLink={`/${locale}/panel/agencies/${agencyId}`}
        type="back"
      />
      <div className="w-full bg-white px-6 py-[28px]">
        <CreateAgenciesSubscriptionForm agencyId={agencyId} locale={locale} />
      </div>
    </>
  );
}
