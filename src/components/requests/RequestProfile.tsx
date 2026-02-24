"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import React from "react";
import { dateFormatterLocale } from "@/utils/locale-date";
import { Departure, RoundTrip } from "../icons";
import { useRequestLog } from "@/components/hooks/requests/useRequestLog";
import { useRequest } from "../hooks/requests/useRequest";
import AccommodationPreferencesCard from "./AccommodationPreferencesCard";
import FlightPreferencesCard from "./FlightPreferencesCard";

export default function RequestProfile({
  requestId,
  locale,
}: {
  requestId: string;
  locale: string;
}) {
  const t = useTranslations("translations");
  const { data: request } = useRequest(requestId);
  const { data: requestLog } = useRequestLog(request?.user?.id);
  // For traveler types
  const adultCount = request?.travelers?.adult ?? 0;
  const childCount = request?.travelers?.children ?? 0;
  const infantCount = request?.travelers?.infant ?? 0;
  const childrenAges = request?.travelers?.childrenAges ?? [];
  // Build an array of traveler-descriptions (e.g. "2 adults", "2 Children (5, 8)", "3 infants")
  const travelerLabels: string[] = [];
  if (adultCount > 0) {
    travelerLabels.push(
      `${adultCount} ${adultCount === 1
        ? t("components.table.fields.adult_type")
        : t("components.table.fields.adults_type")}`
    );
  }
  if (childCount > 0) {
    const childLabel =
      childCount === 1
        ? t("components.table.fields.child_type")
        : t("components.table.fields.children_type");
    const agesSuffix =
      childrenAges.length > 0
        ? ` (${childrenAges.slice(0, childCount).join(", ")})`
        : "";
    travelerLabels.push(`${childCount} ${childLabel}${agesSuffix}`);
  }
  if (infantCount > 0) {
    travelerLabels.push(
      `${infantCount} ${infantCount === 1
        ? t("components.table.fields.infant_type")
        : t("components.table.fields.infants_type")}`
    );
  }
  return (
    <div className="flex flex-col gap-5 bg-[#F9FAFB] p-4">
      <div className="flex gap-5 flex-col justify-between rounded-xl  lg:flex-row ">
        <div className="border-r border-[#E4E7EC] h-full w-full lg:w-1/5 pr-5">
          <div className="flex w-full h-full flex-row-reverse items-center gap-2 rounded-xl border border-[#F2F4F7] bg-white px-4 py-6 lg:flex-col lg:justify-center">
            <Image
              src={(!request?.user?.avatar || !request?.user?.avatar?.filePath) ? "/images/no-image-placeholder.jpg" : request?.user?.avatar?.filePath}
              alt="upload"
              height={100}
              width={100}
              className="size-14 rounded-full border border-[#E7E7E7] object-cover"
            />
            <div className="flex flex-col gap-2">
              <div className="text-center text-lg font-medium text-[#344054]">
                {request?.user.firstName} {request?.user.lastName}
              </div>
              {localStorage.getItem('role') === 'admin' && (
                <>
                  <div className="text-center text-sm font-normal text-[#51525C]">
                    {request?.user.email}
                  </div>
                  <div className="text-center text-sm font-normal text-[#51525C]">
                    {request?.user.phone}
                  </div>
                </>
              )}
              <div className="flex w-fit mx-auto items-center gap-1.5 rounded-lg border border-[#D0D5DD] px-2.5 py-1 ">
                <div className="size-1.5 rounded-full bg-[#5E9EA6]"></div>
                <div className=" text-sm font-medium text-[#344054]">
                  {request?.status}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col gap-3.5">
          {/* Top row: From/To (left) + Price Range (right, w-1/2) */}
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-stretch">
            <div className="flex flex-1 items-center gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 shadow-sm">
              {(request?.offerType === "flightOnly" ||
                request?.offerType === "fullPackage") && (
                  <div>
                    <div className="text-base font-medium text-[#1A1A1E]">
                      {request?.from?.code}
                    </div>
                    <div className="text-base font-normal text-[#51525C]">
                      {locale === "ar"
                        ? request?.from?.labelAr
                        : request?.from?.label}
                    </div>
                  </div>
                )}
              {(request?.offerType === "flightOnly" ||
                request?.offerType === "fullPackage") && (
                  <div className="rtl:rotate-180">
                    {request?.roundTrip ? <RoundTrip /> : <Departure />}
                  </div>
                )}
              <div>
                <div className="text-base font-medium text-[#1A1A1E]">
                  {request?.to?.code}
                </div>
                <div className="text-base font-normal text-[#51525C]">
                  {locale === "ar" ? request?.to?.labelAr : request?.to?.label}
                </div>
              </div>
            </div>
            {(request?.startBudget != null || request?.endBudget != null) && (
              <div className="w-full sm:w-1/2">
                <div className="h-full rounded-xl border border-[#F2F4F7] bg-white p-4 shadow-sm">
                  <div className="mb-1 text-sm font-medium uppercase tracking-wide text-[#667085]">
                    {t("components.table.fields.startBudget")} –{" "}
                    {t("components.table.fields.endBudget")}
                  </div>
                  <div className="text-xl font-semibold text-[#1A1A1E]">
                    {request?.startBudget != null && request?.endBudget != null
                      ? `${request.startBudget} – ${request.endBudget}`
                      : request?.startBudget != null
                        ? String(request.startBudget)
                        : String(request?.endBudget)}
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Dates & Traveler info */}
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
            {request?.dateOption === "MONTH_DURATION" && (
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
                <div className="mb-1 text-base font-normal text-[#667085]">
                  {t("components.table.fields.month")}
                </div>
                <div className="text-lg font-medium text-[#3F3F46]">
                  {request.month}
                </div>
              </div>
            )}
            {request?.dateOption === "MONTH_DURATION" && (
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
                <div className="mb-1 text-base font-normal text-[#667085]">
                  {t("components.table.fields.durationInDays")}
                </div>
                <div className="text-lg font-medium text-[#3F3F46]">
                  {request.durationInDays}
                </div>
              </div>
            )}
            {request?.dateOption === "EXACT_DATES" && (
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
                <div className="mb-1 text-base font-normal text-[#667085]">
                  {t("components.table.fields.start_date")}
                </div>
                <div className="xl:text-lg text-sm font-medium text-[#3F3F46] break-words">
                  {request?.startDate
                    ? dateFormatterLocale(
                      new Date(request.startDate ?? new Date().toString()),
                      locale
                    )
                    : "Not Yet"}
                </div>
              </div>
            )}
            {request?.dateOption === "EXACT_DATES" && (
              <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
                <div className="mb-1 text-base font-normal text-[#667085]">
                  {t("components.table.fields.end_date")}
                </div>
                <div className="xl:text-lg text-sm font-medium text-[#3F3F46] break-words">
                  {request?.endDate
                    ? dateFormatterLocale(
                      new Date(request.endDate ?? new Date().toString()),
                      locale
                    )
                    : "Not Yet"}
                </div>
              </div>
            )}

            <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
              <div className="mb-1 text-base font-normal text-[#667085]">
                {t("components.table.fields.expireDate")}
              </div>
              <div className="xl:text-lg text-sm font-medium text-[#3F3F46] break-words">
                {request?.expireDate
                  ? dateFormatterLocale(
                    new Date(request.expireDate ?? new Date().toString()),
                    locale
                  )
                  : "Not Yet"}
              </div>
            </div>

            <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
              <div className="mb-1 text-base font-normal text-[#667085]">
                {t("components.table.fields.numberOfTravelers")}
              </div>
              <div className="xl:text-lg text-sm font-medium text-[#3F3F46] break-words">
                {travelerLabels.join(", ")}
              </div>
            </div>
            <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
              <div className="mb-1 text-base font-normal text-[#667085]">
                {t("components.table.fields.package_type")}
              </div>
              <div className="xl:text-lg text-sm font-medium text-[#3F3F46] break-words">
                {request?.offerType === "hotelOnly" && (
                  <div>{t("components.table.fields.only_hotel")}</div>
                )}
                {request?.offerType === "flightOnly" && (
                  <div>{t("components.table.fields.only_flight")}</div>
                )}
                {request?.offerType === "fullPackage" && (
                  <div>{t("components.table.fields.full_package")}</div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
      {/* Accommodation & flight preferences (v2 API) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {(request?.offerType === "hotelOnly" ||
          request?.offerType === "fullPackage") && (
            <AccommodationPreferencesCard
              preferences={request?.accommodationPreferences ?? undefined}
              locale={locale}
            />
          )}
        {(request?.offerType === "flightOnly" ||
          request?.offerType === "fullPackage") && (
            <FlightPreferencesCard
              preferences={request?.flightPreferences ?? undefined}
              locale={locale}
            />
          )}
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#F2F4F7] bg-white p-4">
          <div className="mb-1 text-base font-normal text-[#667085]">
            {t("components.table.fields.totalRequests")}
          </div>
          <div className="text-lg font-medium text-[#3F3F46]">
            {requestLog?.totalRequests}
          </div>
        </div>
        <div className="rounded-xl border border-[#F2F4F7] bg-white p-4">
          <div className="mb-1 text-base font-normal text-[#667085]">
            {t("components.table.fields.paidRequests")}
          </div>
          <div className="text-lg font-medium text-[#3F3F46]">
            {requestLog?.paidRequests}
          </div>
        </div>
        <div className="rounded-xl border border-[#F2F4F7] bg-white p-4">
          <div className="mb-1 text-base font-normal text-[#667085]">
            {t("components.table.fields.paidOfferInvoices")}
          </div>
          <div className="text-lg font-medium text-[#3F3F46]">
            {requestLog?.paidOfferInvoices}
          </div>
        </div>
      </div>

      {
        request?.description && (
          <div className="rounded-xl border border-[#F2F4F7] bg-white p-4">
            <div className="mb-1 text-base font-normal text-[#667085]">
              {t("components.table.fields.note")}
            </div>
            <div className="text-lg font-medium text-[#3F3F46]">
              {request?.description}
            </div>
          </div>
        )
      }
    </div >
  );
}
