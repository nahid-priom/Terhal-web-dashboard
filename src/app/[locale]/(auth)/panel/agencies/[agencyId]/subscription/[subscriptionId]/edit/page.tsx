import React, { use } from "react";

import { Header } from "@/components/common/header";
import EditAgencySubscriptionsForm from "@/components/subscriptions/EditAgencySubscriptionsForm";
import { useTranslations } from "next-intl";
interface EditAgencySubscriptionPageProps {
  params: Promise<{
    subscriptionId: string;
    agencyId: string;
    locale: string;
  }>;
}
export default function EditAgencySubscriptionPage(props: EditAgencySubscriptionPageProps) {
  const params = use(props.params);

  const {
    subscriptionId,
    agencyId,
    locale
  } = params;

  const t = useTranslations('translations');
  return (
    <>
      <Header
        title={t('pages.agency.agency_subscription')}
        locale={locale}
        backLink={`/${locale}/panel/agencies/${agencyId}`}
        type="back"
      />
      <div className="w-full bg-white px-6 py-[28px]">
        <EditAgencySubscriptionsForm
          subscriptionId={subscriptionId}
          locale={locale}
        />
      </div>
    </>
  );
}
