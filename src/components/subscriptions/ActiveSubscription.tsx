import { useTranslations } from "next-intl";
import React from "react";

import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { useCurrentAgencyActiveSubscription } from "../hooks/subscriptions/useCurrentAgencyActiveSubscription";

export default function ActiveSubscription({ locale }: { locale: string }) {
  const t = useTranslations("translations");
  const { data: activeSubscription } = useCurrentAgencyActiveSubscription();

  const getDaysDifference = (endDate: string) => {
    const today = new Date();
    const end = new Date(endDate);
    const differenceInTime = end.getTime() - today.getTime();
    const differenceInDays = Math.ceil(differenceInTime / (1000 * 3600 * 24));

    if (differenceInDays > 0) {
      return `${differenceInDays} ${t("pages.subscription.days_remaining")}`;
    } else if (differenceInDays < 0) {
      return `${Math.abs(differenceInDays)} ${t("pages.subscription.days_ago")}`;
    } else {
      return `${t("pages.subscription.expires_today")}`;
    }
  };

  return (
    <div className="w-full lg:w-1/2">
      <div className="mb-5 border-b border-[#E4E7EC] pb-5">
        <div className="mb-1 text-lg font-semibold text-secondary-500">
          {t("pages.subscription.subscription_detail")}
        </div>
        <div className="flex items-center gap-1 text-sm text-[#475467]">
          {activeSubscription ? (
            <>
              {t("pages.subscription.your_current_subscription")} -{" "}
              {activeSubscription?.endDate && (
                <div className="text-sm font-semibold text-[#DC2626]">
                  {getDaysDifference(activeSubscription.endDate)}
                </div>
              )}
            </>
          ) : (
            <div className="text-sm font-semibold text-[#DC2626]">
              {t("pages.subscription.no_active_subscription")}
            </div>
          )}
        </div>
      </div>

      {activeSubscription && (
        <div className="flex flex-col gap-3">
          <div className="w-full lg:w-1/2">
            <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
              <p className="mb-2 text-sm font-normal text-[#51525C]">
                {t("components.table.fields.start_date")}
              </p>
              <p className="text-base font-medium capitalize text-[#667085]">
                {dateWithMonthFormatterLocale(
                  (activeSubscription?.startDate ??
                    new Date().toString()) as unknown as Date,
                  locale
                )}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-1/2">
            <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
              <p className="mb-2 text-sm font-normal text-[#51525C]">
                {t("components.table.fields.end_date")}
              </p>
              <p className="text-base font-medium capitalize text-[#667085]">
                {dateWithMonthFormatterLocale(
                  (activeSubscription?.endDate ??
                    new Date().toString()) as unknown as Date,
                  locale
                )}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-1/2">
            <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
              <p className="mb-2 text-sm font-normal text-[#51525C]">
                {t("components.table.fields.amount")}
              </p>
              <p className="text-base font-medium capitalize text-[#667085]">
                {activeSubscription?.price}
              </p>
            </div>
          </div>

          <div className="w-full lg:w-1/2">
            <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
              <p className="mb-2 text-sm font-normal text-[#51525C]">
                {t("components.table.fields.note")}
              </p>
              <p className="text-base font-medium capitalize text-[#667085]">
                {activeSubscription?.notes}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
