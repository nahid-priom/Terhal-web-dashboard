import React from "react";

import { Header } from "@/components/common/header";
import CreateAgenciesSubscriptionForm from "@/components/subscriptions/CreateSubscriptionsForm";

interface AgencySubscriptionPageProps {
  params: {
    agencyId: string;
    locale: string;
  };
}
export default function AgencySubscriptionPage({
  params: { agencyId, locale },
}: AgencySubscriptionPageProps) {
  return (
    <>
      <Header
        title="Agency subscription"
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
