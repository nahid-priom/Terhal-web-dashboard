import { useTranslations } from "next-intl";
import React from "react";
import AgencySubscriptionsTable from "../agencies/AgencySubscriptionsTable";

export default function SubscriptionHistory({ locale }: { locale: string }) {
  const t = useTranslations("translations");

  return (
    <div className="mt-5 w-full lg:w-2/3">
      <div className="mb-5 border-b border-[#E4E7EC] pb-5">
        <div className="mb-1 text-lg font-semibold text-secondary-500">
          {t("pages.subscription.subscription_History")}
        </div>
        <div className="text-sm text-[#475467]">{t("pages.subscription.your_subscription_history")}</div>
      </div>

      <div className="flex flex-col gap-3">
        <AgencySubscriptionsTable locale={locale} />
      </div>
    </div>
  );
}
