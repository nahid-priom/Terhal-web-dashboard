"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";

import { Button } from "@/components/common/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/common/dialog";
import { useRemoveOffer } from "@/components/hooks/offers";
import { useRequest } from "@/components/hooks/requests/useRequest";
import { useResponse } from "@/components/hooks/requests/useResponse";
import RequestInfoCard from "@/components/requests/RequestInfoCard";
import RequestProfile from "@/components/requests/RequestProfile";
import { useCurrentUserAgencyPermissions } from "@/components/hooks/agencies/useCurrentUserAgencyPermissions";
import { useToast } from "@/components/hooks/common/use-toast";
import {
  dateFormatterWithMonthLocale,
  dateWithMonthFormatterLocale,
} from "@/utils/locale-date";
import { formatDurationToMinutesSeconds } from "@/utils/dateUtils";
import HotelCard from "@/components/unauth/common/HotelCard";

import { Airplane, AirplaneOutline, Edit } from "../icons";
import { TrashIcon } from "../icons/Icons";
import FlightDuration from "../offers/FlightDuration";

// Live countdown component
function LiveCountdown({
  response
}: {
  response: any;
}) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    const updatedAt = response?.updatedAt;
    const expireMinutes = response?.expireDuration;

    if (!updatedAt || expireMinutes == null) {
      setRemainingSeconds(null);
      return;
    }

    const updatedAtMs = new Date(updatedAt).getTime();
    if (Number.isNaN(updatedAtMs)) {
      setRemainingSeconds(null);
      return;
    }

    const expiresAtMs = updatedAtMs + Number(expireMinutes) * 60 * 1000;

    const updateCountdown = () => {
      const nowMs = Date.now();
      const remaining = Math.floor((expiresAtMs - nowMs) / 1000);
      setRemainingSeconds(remaining <= 0 ? null : remaining);
    };

    // Update immediately
    updateCountdown();

    // Update every second
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [response?.updatedAt, response?.expireDuration]);

  if (remainingSeconds === null) {
    return <div>-</div>;
  }

  return (
    <div>
      {formatDurationToMinutesSeconds(remainingSeconds, {
        seconds: "s",
        minutes: "m",
        hours: "h",
        and: "and"
      })}
    </div>
  );
}

export default function RequestDetails({
  requestId,
  locale,
}: {
  requestId: string;
  locale: string;
}) {
  const t = useTranslations("translations");
  const { toast } = useToast();

  const { data: request, isLoading: isRequestLoading } = useRequest(requestId);
  const { data: responses, refetch, isLoading: isResponsesLoading } = useResponse(requestId);
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null);

  // Only call useCurrentUserAgencyPermissions when role is "agency"
  const { data: agencyPermissions, isLoading: isPermissionsLoading } = useCurrentUserAgencyPermissions({
    enabled: role === "agency"
  });

  const { mutate: removeOffer } = useRemoveOffer();

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "agency");
  }, []);

  useEffect(() => {
    // Set loading state based on data fetching status
    if (!isRequestLoading && !isResponsesLoading && (role !== "agency" || !isPermissionsLoading)) {
      // Add a small delay to prevent UI flashing
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
    return undefined; // Explicitly return undefined for the other code path
  }, [isRequestLoading, isResponsesLoading, isPermissionsLoading, role]);

  const handleConfirmDelete = async () => {
    if (!selectedResponseId) {
      return;
    }
    await removeOffer(selectedResponseId, {
      onSuccess: () => {
        refetch();
      },
      onError: (error) => {
        console.error("Error deleting response:", error);
      },
    });

    // Close the modal
    setSelectedResponseId(null);
  };

  const openDeleteModal = (responseId: string) => {
    setSelectedResponseId(responseId);
  };

  const handleResponseClick = (e: React.MouseEvent) => {
    if (request?.status === "paid") {
      e.preventDefault();
      toast({
        variant: "error",
        description: "Cannot respond to a paid request",
      });
      return;
    }

    if (role === "agency" && agencyPermissions && !agencyPermissions.canRespondToRequests) {
      e.preventDefault();
      toast({
        variant: "error",
        description: (agencyPermissions.reason ? `${agencyPermissions.reason}` : ""),
      });
      return;
    }
  };

  const handleEditResponseClick = (e: React.MouseEvent) => {
    if (request?.status === "paid") {
      e.preventDefault();
      toast({
        variant: "error",
        description: "Cannot edit a paid request",
      });
      return;
    }

    if (role === "agency" && agencyPermissions && !agencyPermissions.canEditResponse) {
      e.preventDefault();
      toast({
        variant: "error",
        description: (agencyPermissions.reason ? `${agencyPermissions.reason}` : ""),
      });
      return;
    }
  };


  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#497D83] border-t-transparent"></div>
      </div>
    );
  }

  return (
    <>
      <div className="my-6">
        <div className="mb-3 flex items-center justify-between rounded-lg bg-[#F9FAFB] p-4">
          <div className="text-lg font-semibold text-[#101828]">
            {t("components.table.fields.customerRequest")}
          </div>

          {/* {request?.status !== "expired" && request?.status !== "closed" && request?.status !== "paid" && (
            <>
              {role === "agency" && !isPermissionsLoading && (
                <Link
                  href={`/${locale}/panel/requests/${requestId}/response/new`}
                  onClick={handleResponseClick}
                >
                  <Button className="bg-[#497D83]">
                    {t("components.table.fields.response")}
                  </Button>
                </Link>
              )}
            </>
          )} */}
        </div>

        <div>
          <RequestProfile requestId={requestId} locale={locale} />
        </div>

      </div>


      {responses &&
        responses.length > 0 &&
        responses.map((response: any) => (
          <React.Fragment key={response.id}>
            <div className="mb-3 flex items-center justify-between rounded-lg bg-[#F9FAFB] p-4">
              <div>
                {role === "admin"
                  ? `${t("components.table.fields.response_from")} - ${response?.agency?.agencyName || ""}`
                  : t("components.table.fields.yourResponse")}
              </div>
              {role === "agency" &&
                request?.status !== "expired" &&
                request?.status !== "closed" &&
                request?.status !== "paid" && (

                  <div className="flex flex-row flex-wrap items-center justify-center gap-3">
                    <Link
                      href={`/${locale}/panel/requests/${requestId}/response/${response?.id}`}
                      onClick={handleEditResponseClick}
                    >
                      <Edit />
                    </Link>

                    <div onClick={() => openDeleteModal(response?.id)}>
                      <TrashIcon borderColor="#667085" />
                    </div>
                  </div>
                )}
            </div>
            <div className="mb-10 rounded-2xl border border-[#F2F4F7] bg-white p-4">
              <div className="mb-6">
                <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                  {t("components.table.fields.travel_destination")}
                </div>
                <div className="flex gap-3">
                  {(response.offerType === "flightOnly" ||
                    response.offerType === "fullPackge") && (
                      <div className="w-full lg:w-1/4">
                        <RequestInfoCard
                          title={t("components.table.fields.from_where")}
                          message={
                            locale === "ar"
                              ? response?.from?.labelAr
                              : response?.from?.label
                          }
                        />
                      </div>
                    )}
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.to_where")}
                      message={
                        locale === "ar"
                          ? response?.to?.labelAr
                          : response?.to?.label
                      }
                    />
                  </div>
                </div>
              </div>
              {/* date range */}
              <div className="mb-6">
                <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                  {t("components.table.fields.travel_date")}
                </div>
                <div className="flex gap-3">
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.start_date")}
                      message={dateWithMonthFormatterLocale(
                        (response?.startDate ??
                          new Date().toString()),
                        locale
                      )}
                    />
                  </div>
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.end_date")}
                      message={dateWithMonthFormatterLocale(
                        (response?.endDate ??
                          new Date().toString()),
                        locale
                      )}
                    />
                  </div>
                </div>
              </div>
              {/* price range */}
              <div className="mb-6">
                <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                  {t("components.table.fields.total_price")}
                </div>
                <div className="flex gap-3 flex-wrap">
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.price")}
                      message={response?.totalPrice}
                    />
                  </div>
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.latestResponseExpireDuration")}
                      message={<LiveCountdown response={response} />}
                    />
                  </div>
                  {/* New budget fields */}
                  {request?.startBudget !== undefined && request?.startBudget > 0 && (
                    <div className="w-full lg:w-1/4">
                      <RequestInfoCard
                        title={t("components.table.fields.startBudget")}
                        message={request.startBudget}
                      />
                    </div>
                  )}
                  {request?.endBudget !== undefined && request?.endBudget > 0 && (
                    <div className="w-full lg:w-1/4">
                      <RequestInfoCard
                        title={t("components.table.fields.endBudget")}
                        message={request.endBudget}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                  {t("components.table.fields.numberOfTravelers")}
                </div>
                <div className="flex gap-3">
                  {(request?.travelers?.adult ?? 0) > 0 && (
                    <div className="w-full lg:w-1/4">
                      <RequestInfoCard
                        title={t("components.table.fields.numberOfAdults")}
                        message={`${request?.travelers?.adult} ${t("components.table.fields.adult_type")}`}
                      />
                    </div>
                  )}

                  {(request?.travelers?.children ?? 0) > 0 && (
                    <div className="w-full lg:w-1/4">
                      <RequestInfoCard
                        title={t("components.table.fields.numberOfChildren")}
                        message={`${request?.travelers?.children} ${t("components.table.fields.children_type")}`}
                      />
                    </div>
                  )}

                  {(request?.travelers?.infant ?? 0) > 0 && (
                    <div className="w-full lg:w-1/4">
                      <RequestInfoCard
                        title={t("components.table.fields.numberOfInfant")}
                        message={`${request?.travelers?.infant} ${t("components.table.fields.infant_type")}`}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                  {t("components.table.fields.total_price")}
                </div>
                <div className="flex gap-3">
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.price")}
                      message={response?.totalPrice}
                    />
                  </div>
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.latestResponseExpireDuration")}
                      message={<LiveCountdown response={response} />}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                  {t("components.table.fields.package_type")}
                </div>
                <div className="flex gap-3">
                  <div className="w-full lg:w-1/4">
                    <RequestInfoCard
                      title={t("components.table.fields.package")}
                      message={response?.offerType}
                    />
                  </div>
                </div>
              </div>


              {(response?.offerType === "fullPackage" ||
                response?.offerType === "hotelOnly") && (
                  <div className="mb-6">
                    <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                      {t("components.table.fields.hotel")}
                    </div>
                    <div className="w-full lg:w-1/2">
                      {response?.servicesIncluded?.hotel && response?.servicesIncluded?.hotel?.data && <HotelCard
                        data={{
                          data: response?.servicesIncluded?.hotel?.data,
                          rooms: response?.servicesIncluded?.hotel?.room && response?.servicesIncluded?.hotel?.room.length > 0 ? response?.servicesIncluded?.hotel?.room : response?.servicesIncluded?.hotel?.rooms
                        }}
                      />}
                    </div>
                  </div>
                )}


              {(response?.offerType === "fullPackage" ||
                response?.offerType === "flightOnly") && (
                  <div className="mb-6">
                    <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                      {t("components.table.fields.airline_company")}
                    </div>

                    {response?.servicesIncluded?.flights.map((flight: any) => (
                      <div className="w-full py-3 lg:w-1/2" key={flight.id}>
                        <div className="mb-3 text-lg font-medium text-[#3D3D3D]">
                          {flight.flightType === "departure"
                            ? t("components.table.fields.departure_flight")
                            : t("components.table.fields.inbound_flight")}
                        </div>

                        <div className="mb-3 rounded-2xl border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                          <div className="mb-2 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                            <div className="flex items-center gap-2">
                              <div className="size-[33px] rounded-full">
                                <img
                                  className="size-full rounded-full"
                                  src={flight?.segments[0]?.airline?.avatar}
                                  alt=""
                                />
                              </div>
                              <div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {locale === "ar"
                                    ? flight?.segments[0]?.airline?.nameAr
                                    : flight?.segments[0]?.airline?.name}
                                </div>
                                <div className="text-xs font-normal text-[#5D5D5D]">
                                  {flight?.segments?.length - 1}{" "}
                                  {t("components.table.fields.layovers")}
                                </div>
                              </div>
                            </div>

                            <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

                            <div className="flex w-full items-center">
                              <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.from")}
                                </div>
                                <div className="text-base font-medium text-[#353535]">
                                  {locale === "ar"
                                    ? flight?.segments[0]?.from?.city?.labelAr
                                    : flight?.segments[0]?.from?.city?.label}
                                </div>
                              </div>

                              <div className="relative w-2/3">
                                <div
                                  className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                        after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
                                >
                                  {locale === 'ar' ? <div className="rtl:rotate-180">
                                    <Airplane />
                                  </div> : <Airplane />}
                                </div>
                                <div className="text-center text-sm font-normal text-[#888888]">
                                  {flight?.segments[0]?.from?.hour}
                                </div>
                              </div>

                              <div className="w-1/3">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.to")}
                                </div>
                                <div className="text-base font-medium text-[#353535]">
                                  {locale === "ar"
                                    ? flight?.segments[0]?.to?.city?.labelAr
                                    : flight?.segments[0]?.to?.city?.label}
                                </div>
                              </div>
                            </div>
                            <FlightDuration
                              mins={flight?.segments.reduce((total: any, segment: any) => total + (segment.durationMinutes || 0), 0)} />
                            <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                              <div>
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.flight_type")}
                                </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.class === "economy"
                                    ? `${t("components.table.fields.economy")}`
                                    : flight?.class === "premium_economy"
                                      ? `${t("components.table.fields.premium_economy")}`
                                      : flight?.class === "business"
                                        ? `${t("components.table.fields.business")}`
                                        : flight?.class === "first_class"
                                          ? `${t("components.table.fields.first_class")}`
                                          : flight?.class}
                                </div>
                              </div>
                              <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                              <div className="flex flex-col justify-center items-center gap-1">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.luggage_count")} (kg)
                                </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.segments[0]?.luggageKG}
                                </div>
                              </div>
                              <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                              <div className="flex flex-col justify-center items-center gap-1">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.pieces")}
                                </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.pieces || flight?.segments[0]?.pieces || 0}
                                </div>
                              </div>
                              <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                              <div className="flex flex-col justify-center items-center gap-1">
                                <div className="text-xs font-normal text-[#888888]">
                                  {t("components.table.fields.carry_on")}
                                </div>
                                <div className="text-sm font-medium text-[#353535]">
                                  {flight?.carryOnPieces || flight?.segments[0]?.carryOnPieces || 0}
                                </div>
                              </div>
                            </div>
                          </div>


                          <div className="px-3 py-4">
                            {flight.segments.map((segment: any, index: any) => (
                              <React.Fragment key={index}>
                                <div className="mb-3">
                                  <div className="text-xs font-normal text-[#888888]">
                                    {dateFormatterWithMonthLocale(
                                      (segment?.from?.date ??
                                        new Date().toString()),
                                      locale
                                    )}
                                  </div>
                                  <div className="text-lg font-medium text-[#353535]">
                                    {segment.from.hour}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize">
                                    {locale === "ar"
                                      ? segment.from?.city?.labelAr
                                      : segment.from?.city?.label}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize my-1">
                                    {locale === "ar"
                                      ? segment.from?.airport?.nameAr
                                      : segment.from?.airport?.name}
                                  </div>
                                </div>

                                <div className="">
                                  <div className="text-xs font-normal text-[#888888]">
                                    {dateFormatterWithMonthLocale(
                                      (segment?.to?.date ??
                                        new Date().toString()),
                                      locale
                                    )}
                                  </div>
                                  <div className="text-lg font-medium text-[#353535]">
                                    {segment.to.hour}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize">
                                    {locale === "ar"
                                      ? segment.to?.city?.labelAr
                                      : segment.to?.city?.label}
                                  </div>
                                  <div className="text-sm font-normal text-[#888888] capitalize my-1">
                                    {locale === "ar"
                                      ? segment.to?.airport?.nameAr
                                      : segment.to?.airport?.name}
                                  </div>
                                </div>
                                <FlightDuration mins={segment?.durationMinutes || 0} />
                                {index !== flight.segments.length - 1 && (
                                  <div className="my-6 flex items-center justify-between rounded-full bg-[#F6F6F6] px-4 py-2">
                                    <div className="flex items-center gap-2">
                                      <div className="rtl:rotate-90">
                                        <AirplaneOutline />
                                      </div>
                                      <div className="text-sm font-normal">
                                        {t("components.table.fields.layover_in")}
                                      </div>
                                      <div className="text-sm font-medium">
                                        {locale === "ar"
                                          ? flight.segments[index + 1]?.from?.city
                                            ?.labelAr
                                          : flight.segments[index + 1]?.from?.city
                                            ?.label}
                                      </div>
                                    </div>
                                    {/* <div */}
                                    {/*  className="w-fit rounded-full border-2 border-white px-4 py-2 text-xs font-medium text-[#353535] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.2)] backdrop-blur-[20px]" */}
                                    {/* > */}
                                    {/* </div> */}
                                  </div>
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}




              <div className="mb-6">
                <div className="font-base mb-6 border-b border-[#E4E7EC] py-4 font-medium text-[#1A1A1E]">
                  {t("components.table.fields.anyNote")}
                </div>
                <div className="flex gap-3">
                  <div className="w-full lg:w-2/4">
                    <div className="w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                      <p className="mb-2 text-sm font-normal text-[#51525C]">{t("components.table.fields.note")}</p>
                      <p className="text-base font-medium text-[#667085]">{response?.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </React.Fragment>
        ))}
      {request?.status !== "expired" && request?.status !== "closed" && request?.status !== "paid" && (
        <>

          {responses && responses?.length < 3 && role === "agency" && (
            <div className="my-3">
              <div className="rounded-xl bg-[#F9FAFB] p-5">
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="flex size-20 items-center justify-center rounded-full bg-white">
                    <svg
                      width="34"
                      height="34"
                      viewBox="0 0 34 34"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <g clip-path="url(#clip0_717_32585)">
                        <path
                          d="M28.4696 11.4888L24.5409 15.1802L28.5223 26.1357C28.5905 26.325 28.6032 26.5298 28.5588 26.726C28.5144 26.9222 28.4149 27.1017 28.2718 27.2432L25.1078 30.4072C24.997 30.5152 24.8644 30.5981 24.7188 30.6504C24.5733 30.7027 24.4182 30.7232 24.264 30.7104C24.1108 30.6933 23.9631 30.6432 23.8312 30.5635C23.6992 30.4839 23.586 30.3766 23.4994 30.249L17.8832 22.0356L15.4047 24.3164V27.019C15.4013 27.3012 15.2878 27.5709 15.0882 27.7705L12.4515 30.4072C12.3545 30.5038 12.2393 30.5803 12.1126 30.6324C11.9859 30.6844 11.8502 30.7109 11.7133 30.7104L11.4759 30.6841C11.3006 30.6444 11.1384 30.5606 11.0045 30.4407C10.8707 30.3207 10.7698 30.1685 10.7113 29.9985L9.01061 24.9756L3.98766 23.2749C3.81771 23.2164 3.66552 23.1155 3.54554 22.9816C3.42556 22.8478 3.34176 22.6856 3.30212 22.5103C3.26386 22.3354 3.2691 22.1538 3.31737 21.9814C3.36564 21.809 3.45546 21.6511 3.57897 21.5215L6.21569 18.8848C6.41661 18.6889 6.68656 18.58 6.96716 18.5815H9.69616L12.1615 16.103L3.73718 10.5C3.61156 10.4084 3.50588 10.2922 3.42656 10.1585C3.34724 10.0248 3.29593 9.87632 3.27575 9.72216C3.26104 9.56588 3.28055 9.40826 3.33292 9.26028C3.38528 9.11229 3.46924 8.97748 3.57897 8.86523L6.74303 5.70117C6.88505 5.55899 7.06517 5.46093 7.26167 5.41883C7.45817 5.37672 7.66265 5.39236 7.85046 5.46386L18.806 9.44531L22.3129 5.72753C22.3496 5.67313 22.394 5.62429 22.4447 5.58251C23.218 4.82976 24.2503 4.40196 25.3294 4.38712C26.4085 4.37228 27.4522 4.77153 28.2459 5.50273C29.0396 6.23394 29.5229 7.24151 29.5964 8.31818C29.6699 9.39484 29.328 10.4587 28.641 11.291C28.5945 11.3654 28.5367 11.4322 28.4696 11.4888Z"
                          fill="#BED8DA"
                        />
                      </g>
                      <defs>
                        <clipPath id="clip0_717_32585">
                          <rect
                            width="33.75"
                            height="33.75"
                            fill="white"
                            transform="translate(0.125 0.125)"
                          />
                        </clipPath>
                      </defs>
                    </svg>
                  </div>
                  <div className="m-auto w-1/4 text-center text-base font-normal text-[#667085]">
                    {responses && responses.length ? 'You can add up to three responses. Feel free to add another if needed.' : t("common.message.unansweredRequest")}
                  </div>

                  <Link
                    href={`/${locale}/panel/requests/${requestId}/response/new`}
                    onClick={handleResponseClick}
                  >
                    <Button className="bg-[#497D83]" size="xl">
                      {responses && responses.length ? 'Add another response' : t("common.buttons.respondToIt")}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}

        </>
      )}
      <Dialog
        open={!!selectedResponseId}
        onOpenChange={() => setSelectedResponseId(null)}
      >
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {t("common.message.delete_title")}
            </DialogTitle>
            <DialogDescription>
              <p className="text-sm">{t("common.message.delete_des")}</p>

              <div className="mt-6 flex w-full flex-col space-y-3">
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-center text-[#F04438]"
                    onClick={handleConfirmDelete}
                  >
                    {t("common.buttons.delete")}
                  </Button>
                </DialogClose>
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB] text-center"
                    type="button"
                  >
                    {t("common.buttons.cancel")}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
