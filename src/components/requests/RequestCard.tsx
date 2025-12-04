import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import React from "react";

import { dateWithMonthFormatterLocale } from "@/utils/locale-date";

export default function RequestCard({
  data,
  locale,
}: {
  data: any;
  locale: string;
}) {
  const t = useTranslations("translations");
  return (
    <div className="flex flex-col items-center rounded-xl bg-[#F9FAFB] px-5 py-3 lg:flex-row">
      <div className=" flex w-full gap-4 lg:w-[30%]">
        <Image
          src={(!data?.user?.avatar || !data?.user?.avatar?.filePath) ? "/images/no-image-placeholder.jpg" : data?.user?.avatar?.filePath}
          alt="upload"
          height={100}
          width={100}
          className="size-14  min-h-14 min-w-14 rounded-full border border-[#E7E7E7] object-cover"
        />
        <div>
          <div className="text-lg font-semibold text-[#344054]">
            {data?.user?.firstName} {data?.user?.lastName}
          </div>
          <div className="flex items-center gap-2">
            {(data?.offerType === "flightOnly" ||
              data?.offerType === "fullPackage") && (
                <div className="text-base font-medium text-[#667085]">
                  {locale === "ar" ? data?.from?.labelAr : data?.from?.label}
                </div>
              )}
            {(data?.offerType === "flightOnly" ||
              data?.offerType === "fullPackage") && (
                <div className="rtl:rotate-180">
                  <ArrowRight />
                </div>
              )}
            <div className="text-base font-medium text-[#667085]">
              {locale === "ar" ? data?.to?.labelAr : data?.to?.label}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-5 hidden h-[112px] w-px bg-[#E4E7EC] lg:block"></div>
      <div className="lg:q-[65%] mt-4 w-full lg:mt-0">
        <div className="mb-3.5 flex  items-center gap-3">
          {(data?.offerType === "flightOnly" ||
            data?.offerType === "fullPackage") && (
              <div>
                <div className="text-base font-medium text-[#1A1A1E]">
                  {data?.from?.code}
                </div>
                <div className="text-base font-normal text-[#51525C]">
                  {locale === "ar" ? data?.from?.labelAr : data?.from?.label}
                </div>
              </div>
            )}
          {(data?.offerType === "flightOnly" ||
            data?.offerType === "fullPackage") && (
              <div className="rtl:rotate-180">
                <ArrowRight />
              </div>
            )}

          <div>
            <div className="text-base font-medium text-[#1A1A1E]">
              {data?.to?.code}
            </div>
            <div className="text-base font-normal text-[#51525C]">
              {locale === "ar" ? data?.to?.labelAr : data?.to?.label}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:flex-row">
          {data?.dateOption === "EXACT_DATES" && (
            <div>
              <div className="mb-0.5 text-base font-normal text-[#70707B]">
                {t("components.table.fields.start_date")}
              </div>
              <div className="text-base font-medium text-[#3F3F46]">
                {data?.startDate
                  ? dateWithMonthFormatterLocale(
                    new Date(data?.startDate ?? new Date().toString()),
                    locale
                  )
                  : "Not Yet"}
              </div>
            </div>
          )}
          {data?.dateOption === "EXACT_DATES" && (
            <div>
              <div className="mb-0.5 text-base font-normal text-[#70707B]">
                {t("components.table.fields.end_date")}
              </div>
              <div className="text-base font-medium text-[#3F3F46]">
                {data?.endDate
                  ? dateWithMonthFormatterLocale(
                    new Date(data?.endDate ?? new Date().toString()),
                    locale
                  )
                  : "Not Yet"}
              </div>
            </div>
          )}

          {data?.dateOption === "MONTH_DURATION" && (
            <div>
              <div className="mb-0.5 text-base font-normal text-[#70707B]">
                {t("components.table.fields.month")}
              </div>
              <div className="text-base font-medium text-[#3F3F46]">
                {data?.month}
              </div>
            </div>
          )}

          {data?.dateOption === "MONTH_DURATION" && (
            <div>
              <div className="mb-0.5 text-base font-normal text-[#70707B]">
                {t("components.table.fields.durationInDays")}
              </div>
              <div className="text-base font-medium text-[#3F3F46]">
                {data?.durationInDays}
              </div>
            </div>
          )}
          <div>
            <div className="mb-0.5 text-base font-normal text-[#70707B]">
              {t("components.table.fields.numberOfTravelers")}
            </div>
            <div className="text-base font-medium text-[#3F3F46]">
              {[
                data?.travelers?.adult > 0 &&
                `${data.travelers.adult} ${t("components.table.fields.adult_type")}`,
                data?.travelers?.children > 0 &&
                `${data.travelers.children} ${t("components.table.fields.children_type")}`,
                data?.travelers?.infant > 0 &&
                `${data.travelers.infant} ${t("components.table.fields.infant_type")}`,
              ]
                // Remove any false/undefined entries
                .filter(Boolean)
                // Join what’s left with a comma + space
                .join(", ")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
