"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import React from "react";
import { dateFormatterLocale } from "@/utils/locale-date";
import {
  Buliding,
  Departure,
  Home,
  RoundTrip,
  Star,
  // If you have a round-trip icon, import it here:
  // RoundTripIcon,
} from "../icons";
import {

  HotelRating
} from '@/types/hotelEnums';
import { useRequestLog } from '@/components/hooks/requests/useRequestLog';
import { useRequest } from "../hooks/requests/useRequest";

export default function RequestProfile({
  requestId,
  locale,
}: {
  requestId: string;
  locale: string;
}) {
  const t = useTranslations("translations");
  const isRTL = locale == "ar"
  const { data: request } = useRequest(requestId);
  const { data: requestLog } = useRequestLog(request?.user?.id);
  // For traveler types
  const adultCount = request?.travelers?.adult ?? 0;
  const childCount = request?.travelers?.children ?? 0;
  const infantCount = request?.travelers?.infant ?? 0;
  // Build an array of traveler-descriptions (e.g. "2 adults", "1 child", "3 infants")
  const travelerLabels: string[] = [];
  if (adultCount > 0) {
    travelerLabels.push(
      `${adultCount} ${adultCount === 1
        ? t("components.table.fields.adult_type") // singular
        : t("components.table.fields.adults_type") // plural (ensure you have this in translations)
      }`
    );
  }
  if (childCount > 0) {
    travelerLabels.push(
      `${childCount} ${childCount === 1
        ? t("components.table.fields.child_type") // singular
        : t("components.table.fields.children_type") // plural
      }`
    );
  }
  if (infantCount > 0) {
    travelerLabels.push(
      `${infantCount} ${infantCount === 1
        ? t("components.table.fields.infant_type") // singular
        : t("components.table.fields.infants_type") // plural
      }`
    );
  }

  return (
    <div className="flex flex-col gap-5 bg-[#F9FAFB] p-4">
      <div className="flex gap-5 flex-col justify-between rounded-xl  lg:flex-row ">
        <div className="border-r border-[#E4E7EC] h-full w-full lg:w-1/5 pr-5">
          <div className="flex w-full h-full flex-row-reverse items-center gap-2 rounded-xl border border-[#F2F4F7] bg-white px-2 py-3   lg:flex-col lg:justify-center">
            <Image
              src={(!request?.user?.avatar || !request?.user?.avatar?.filePath) ? "/images/no-image-placeholder.jpg" : request?.user?.avatar?.filePath}
              alt="upload"
              height={100}
              width={100}
              className="size-14 rounded-full border border-[#E7E7E7] object-cover"
            />
            <div className="flex flex-col gap-2">
              <div className="flex flex-col">
                <h3 className="text-center text-lg font-medium text-[#344054]">{request?.user.firstName} {request?.user.lastName}</h3>
                <span className="text-center !m-0 font-medium text-gray-400 !text-sm">
                  {isRTL ? request?.user?.nationality?.nationalityAr : request?.user?.nationality?.nationality}
                </span>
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
        <div className="flex w-full flex-col  gap-3.5">
          {/* Origin & Destination */}
          <div className="flex items-center gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4">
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
      {/* New budget fields */}
      <div className="flex justify-start items-center gap-2 w-full bg-[#F9FAFB] p-4">
        {request?.startBudget !== undefined && (
          <div className="w-1/2 lg:w-1/4">
            <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 capitalize">
              <div className="mb-1 text-base font-normal text-[#667085]">
                {t("components.table.fields.startBudget")}
              </div>
              <div className="text-lg font-medium text-[#3F3F46]">
                {request.startBudget}
              </div>
            </div>
          </div>

        )}
        {request?.endBudget !== undefined && (
          <div className="w-1/2 lg:w-1/4">
            <div className="w-full gap-4 rounded-xl border border-[#F2F4F7] bg-white p-4 capitalize">
              <div className="mb-1 text-base font-normal text-[#667085]">
                {t("components.table.fields.endBudget")}
              </div>
              <div className="text-lg font-medium text-[#3F3F46]">
                {request?.endBudget}
              </div>
            </div>
          </div>
        )}
      </div>
      {
        request?.offerType !== "flightOnly" && (
          <div className="rounded-xl border border-[#F2F4F7] bg-white p-4">

            <div className="">
              <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                {t("components.table.fields.whatIncludesInHotel")}
              </div>
              {request?.accommodationPreferences ? (
                <div className="flex flex-wrap gap-3">
                  {request.accommodationPreferences.accommodationType && (
                    <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
                      <Buliding />
                      <div className="text-sm font-medium text-[#667085]">
                        {t("components.table.fields.type_of_room")}:{" "}
                        {t(
                          `components.table.fields.${request.accommodationPreferences.accommodationType}` as any
                        )}
                      </div>
                    </div>
                  )}
                  {request.accommodationPreferences.hotelStar && (
                    <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
                      <Star />
                      <div className="text-sm font-medium text-[#667085]">
                        {t("components.table.fields.hotelRating")}:{" "}
                        {t(
                          `components.table.fields.${request.accommodationPreferences.hotelStar}` as any
                        )}
                      </div>
                    </div>
                  )}
                  {request.accommodationPreferences.hotelRating === HotelRating.TOP_RATED && (
                    <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
                      <Star />
                      <div className="text-sm font-medium text-[#667085]">
                        {t("components.table.fields.top_rated")}
                      </div>
                    </div>
                  )}
                  {request.accommodationPreferences.roomPreferences?.map(
                    (preference, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2"
                      >
                        <Home />
                        <div className="text-sm font-medium text-[#667085]">
                          {t("components.table.fields.room")}:{" "}
                          {t(`components.table.fields.${preference}` as any)}
                        </div>
                      </div>
                    )
                  )}
                  {request.accommodationPreferences.locationPreferences &&
                    request.accommodationPreferences.locationPreferences.length >
                    0 && (
                      <div className="flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-2">
                        <Buliding />
                        <div className="text-sm font-medium text-[#667085]">
                          {t("components.table.fields.where_is_your_hotel")}:{" "}
                          {request?.accommodationPreferences.locationPreferences
                            .map((preference) =>
                              t(`components.table.fields.${preference}` as any)
                            )
                            .join(", ")}
                        </div>
                      </div>
                    )}
                </div>
              ) : (
                <div className="text-center py-4 text-[#667085]">
                  {t("components.table.fields.no_hotel_inclusion_details")}
                </div>
              )}
            </div>

          </div>
        )
      }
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
