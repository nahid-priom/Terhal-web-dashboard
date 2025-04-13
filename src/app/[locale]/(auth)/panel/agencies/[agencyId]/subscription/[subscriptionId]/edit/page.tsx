import React from "react";

import { Header } from "@/components/common/header";
import EditAgencySubscriptionsForm from "@/components/subscriptions/EditAgencySubscriptionsForm";

interface EditAgencySubscriptionPageProps {
  params: {
    subscriptionId: string;
    agencyId: string;
    locale: string;
  };
}
export default function EditAgencySubscriptionPage({
  params: { subscriptionId, agencyId, locale },
}: EditAgencySubscriptionPageProps) {
  return (
    <>
      <Header
        title="Agency subscription"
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
