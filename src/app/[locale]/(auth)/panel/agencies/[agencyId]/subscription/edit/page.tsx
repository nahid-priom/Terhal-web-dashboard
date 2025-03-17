import React from "react";

import { Header } from "@/components/common/header";
import EditAgenciesSubscriptionForm from "@/components/subscriptions/EditSubscriptionsForm";

interface EditAgencySubscriptionPageProps {
  params: {
    agencyId: string;
    locale: string;
  };
}
export default function EditAgencySubscriptionPage({
  params: { agencyId, locale },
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
        <EditAgenciesSubscriptionForm agencyId={agencyId} locale={locale} />
      </div>
    </>
  );
}
