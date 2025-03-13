import { useTranslations } from "next-intl";
import React from "react";

import useAuthStore from "@/store/authStore";
import AgencySubscriptionsTable from "../agencies/AgencySubscriptionsTable";

export default function SubscriptionHistory({ locale }: { locale: string }) {
  const t = useTranslations("translations");
  const { userId } = useAuthStore();

  return (
    <div className="mt-5 w-full lg:w-1/2">
      <div className="mb-5 border-b border-[#E4E7EC] pb-5">
        <div className="mb-1 text-lg font-semibold text-secondary-500">
          {t("pages.subscription.subscription_History")}
        </div>
        <div className="text-sm text-[#475467]">Your Subscription History</div>
      </div>

      <div className="flex flex-col gap-3">
        <AgencySubscriptionsTable locale={locale} agencyId={userId} />
      </div>
    </div>
  );
}
