import React from "react";
import { useTranslations } from "next-intl";

import ActiveSubscription from "@/components/subscriptions/ActiveSubscription";
import SubscriptionHistory from "@/components/subscriptions/SubscriptionHistory";
import { useCurrentAgencyActiveSubscription } from "../hooks/subscriptions/useCurrentAgencyActiveSubscription";
import { useAgencySubscriptions } from "../hooks/subscriptions/useAgencySubscriptions";

export default function SubscriptionDetails({ locale }: { locale: string }) {
  const t = useTranslations("translations");
  const { data: activeSubscription } = useCurrentAgencyActiveSubscription();
  const { data: historyData } = useAgencySubscriptions({
    page: 1,
    take: 1,
  });

  // If both active and history are empty
  if (
    !activeSubscription &&
    (!historyData?.data || historyData.data.length === 0)
  ) {
    return (
      <div className="w-full p-4">
        <div className="text-base font-medium text-[#DC2626]">
          {t("pages.subscription.no_subscription")}
        </div>
      </div>
    );
  }

  // If only active is empty but history exists
  if (!activeSubscription && historyData?.data && historyData.data.length > 0) {
    return (
      <div className="">
        <div className="w-full p-4">
          <div className="text-base font-medium text-[#DC2626]">
            {t("pages.subscription.no_active_subscription")}
          </div>
        </div>
        <SubscriptionHistory locale={locale} />
      </div>
    );
  }

  // Default case: show both sections
  return (
    <div className="">
      <ActiveSubscription locale={locale} />
      <SubscriptionHistory locale={locale} />
    </div>
  );
}
