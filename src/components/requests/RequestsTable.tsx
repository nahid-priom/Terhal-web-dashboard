"use client";

import { useTranslations } from "next-intl";
import React, { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/common/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/common/dialog";
import { StatusFilter } from "@/components/common/statusFilter";
import { toast } from "@/components/hooks/common/use-toast";
import { useRemoveRequest } from "@/components/hooks/requests/useRemoveRequest";
import { useRequests } from "@/components/hooks/requests/useRequests";
import { Airplane, Eye, RoundTrip, Search } from "@/components/icons";
import { dateTimeFormatterLocale } from "@/utils/locale-date";
import { formatDurationToMinutesSeconds } from "@/utils/dateUtils";
import type { IRequestSchema } from "@/apis/request";
import { Input } from "@/components/common/input";
import RangeDatePicker from "@/components/common/RangeDatePicker";
import { useDebounce } from "@/components/hooks/common/use-debounce";
import { shortenId } from "@/utils/Helpers";

// Live countdown component
function LiveCountdown({
  minutesStr,
  updatedAtStr
}: {
  minutesStr: string;
  updatedAtStr: string;
}) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  React.useEffect(() => {
    if (!minutesStr || !updatedAtStr) {
      setRemainingSeconds(null);
      return;
    }

    const minutesNum = parseFloat(minutesStr);
    const updatedAtMs = new Date(updatedAtStr).getTime();

    if (isNaN(minutesNum) || isNaN(updatedAtMs)) {
      setRemainingSeconds(null);
      return;
    }

    const expireAtMs = updatedAtMs + minutesNum * 60 * 1000;

    const updateCountdown = () => {
      const now = Date.now();
      const remaining = Math.floor((expireAtMs - now) / 1000);
      setRemainingSeconds(remaining <= 0 ? null : remaining);
    };

    // Update immediately
    updateCountdown();

    // Update every second
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [minutesStr, updatedAtStr]);

  if (remainingSeconds === null) {
    return <div>-</div>;
  }

  return (
    <div>
      {formatDurationToMinutesSeconds(remainingSeconds, {
        seconds: "s",
        minutes: "m",
        and: "and",
      })}
    </div>
  );
}

// Request Card Component
function RequestCard({
  request,
  locale
}: {
  request: IRequestSchema;
  locale: string;
}) {
  const t = useTranslations("translations");

  const getStatusBadge = (status: string) => {
    let bgColor = "bg-[#12284A]"; // Default for "responded"
    let label = t("components.table.fields.responded");

    if (status === "not-responded") {
      bgColor = "bg-[#5E9EA6]";
      label = t("components.table.fields.not-responded");
    } else if (status === "expired") {
      bgColor = "bg-red-500";
      label = t("components.table.fields.expired");
    } else if (status === "paid") {
      bgColor = "bg-green-500";
      label = t("components.table.fields.paid");
    } else if (status === "closed") {
      bgColor = "bg-gray-500";
      label = t("components.table.fields.closed");
    }

    return (
      <div className="flex w-fit items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-2 py-1 text-xs font-medium text-[#344054]">
        <div className={`size-1.5 rounded-full ${bgColor}`} />
        {label}
      </div>
    );
  };

  const getPackageType = (offerType: string) => {
    if (offerType === "hotelOnly") {
      return t("components.table.fields.only_hotel");
    }
    if (offerType === "flightOnly") {
      return t("components.table.fields.only_flight");
    }
    if (offerType === "fullPackage") {
      return t("components.table.fields.full_package");
    }
    return offerType;
  };
  return (
    <>
      {/* Desktop Layout - Narrow Cards with All Fields */}
      <div className="hidden xl:block bg-white rounded-xl border border-[#D0D5DD] p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between">
          {/* Left Section - Request Info */}
          <div className="flex items-center gap-3 flex-1">
            <div className="w-[120px]">
              <h3 className="text-sm font-semibold text-[#344054] en-medium  break-words"
                data-real-id={request.requestId || request.id} onCopy={(e) => {
                  e.preventDefault(); // Stop default copying
                  const realId = e.currentTarget.dataset.realId;
                  if (realId) navigator.clipboard.writeText(realId);
                }}>
                {request.requestId ?? shortenId(request.requestId || request.id)}
              </h3>
              <p className="text-xs text-[#667085]">
                {request.user.firstName} {request.user.lastName}
              </p>
            </div>

            <div className="min-w-[250px]">
              <h4 className="text-xs font-medium text-[#344054] mb-1">
                {t("components.table.fields.destination")}
              </h4>
              <div className="flex items-center gap-2 text-sm text-[#667085]">
                {(request.offerType === "flightOnly" || request.offerType === "fullPackage") && (
                  <>
                    <span>
                      {locale === "ar" ? request.from?.labelAr : request.from?.label}
                    </span>
                    <div>
                      {request.roundTrip ? <RoundTrip /> : <Airplane />}
                    </div>
                  </>
                )}
                <span>
                  {locale === "ar" ? request.to?.labelAr : request.to?.label}
                </span>
              </div>
            </div>

            <div className="w-[110px]">
              <h4 className="text-xs font-medium text-[#344054] mb-1">
                {t("components.table.fields.package_type")}
              </h4>
              <p className="text-sm text-[#667085]">{getPackageType(request.offerType)}</p>
            </div>

            <div className="w-[140px]">
              <h4 className="text-xs font-medium text-[#344054] mb-1">
                {t("components.table.fields.travelers")}
              </h4>
              <div className="flex gap-2 flex-col">
                {request.travelers.adult > 0 && (
                  <div className="w-fit rounded-full flex items-center justify-center min-w-fit border border-[#E9D7FE] bg-[#F9F5FF] px-1.5 py-0.5 text-[10px] font-medium text-[#6941C6]">
                    {request.travelers.adult} {t("components.table.fields.adults_type")}
                  </div>
                )}
                {request.travelers.children > 0 && (
                  <div className="w-fit rounded-full flex items-center justify-center min-w-fit border border-[#B2DDFF] bg-[#EFF8FF] px-1.5 py-0.5 text-[10px] font-medium text-[#175CD3]">
                    {request.travelers.children} {t("components.table.fields.children_type")}
                  </div>
                )}
                {request.travelers.infant > 0 && (
                  <div className="w-fit rounded-full flex items-center justify-center min-w-fit border border-[#5E9EA6] bg-[#EFF8FF] px-1.5 py-0.5 text-[10px] font-medium text-[#5E9EA6]">
                    {request.travelers.infant} {t("components.table.fields.infants_type")}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-[150px]">
                <h4 className="text-xs font-medium text-[#344054] mb-1">
                  {t("components.table.fields.start_date")}
                </h4>
                <p className="text-sm text-[#667085]">
                  {request.startDate ? dateTimeFormatterLocale(new Date(request.startDate), locale) : "-"}
                </p>
              </div>

              <div className="w-[150px]">
                <h4 className="text-xs font-medium text-[#344054] mb-1">
                  {t("components.table.fields.end_date")}
                </h4>
                <p className="text-sm text-[#667085]">
                  {request.endDate ? dateTimeFormatterLocale(new Date(request.endDate), locale) : "-"}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-[150px]">
                <h4 className="text-xs font-medium text-[#344054] mb-1">
                  {t("components.table.fields.expireDate")}
                </h4>
                <p className="text-sm text-[#667085]">
                  {request.expireDate ? dateTimeFormatterLocale(new Date(request.expireDate), locale) : "-"}
                </p>
              </div>

              <div className="w-[150px]">
                <h4 className="text-xs font-medium text-[#344054] mb-1">
                  {t("components.table.fields.expireOn")}
                </h4>
                <div className="text-sm text-[#667085]">
                  <LiveCountdown
                    minutesStr={request.latestResponseExpireDuration || ""}
                    updatedAtStr={request.latestResponseUpdatedAt || ""}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-[100px]">
                <h4 className="text-xs font-medium text-[#344054] mb-1">
                  {t("components.table.fields.responses")}
                </h4>
                <div className={`rounded-md px-2 py-1 w-fit ${request.responseCount > 0
                  ? "bg-[#F0FDF4] border border-[#BBF7D0]"
                  : "bg-[#FEF2F2] border border-[#FECACA]"
                  }`}>
                  <div className={`text-xs font-medium w-fit ${request.responseCount > 0
                    ? "text-[#166534]"
                    : "text-[#DC2626]"
                    }`}>
                    {request.responseCount > 0
                      ? t("components.table.fields.yes")
                      : t("components.table.fields.no")}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-medium text-[#344054] mb-1">
                  {t("components.table.fields.status")}
                </h4>
                {getStatusBadge(request.status)}
              </div>
            </div>


          </div>

          {/* Right Section - Status and Actions */}
          <div className="flex items-center gap-4">

            <div className="flex gap-2">
              <Link href={`/${locale}/panel/requests/${request.id}`}>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Eye />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div >

      {/* Mobile/Tablet Layout - Full Cards */}
      < div className="xl:hidden bg-white rounded-lg border border-[#D0D5DD] p-6 shadow-sm hover:shadow-md transition-shadow" >
        {/* Header with Request ID and Status */}
        <div className="flex justify-between items-start mb-4" >
          <div>
            <h3 className="text-sm font-semibold text-[#344054] en-medium  break-words"
              data-real-id={request.requestId || request.id} onCopy={(e) => {
                e.preventDefault(); // Stop default copying
                const realId = e.currentTarget.dataset.realId;
                if (realId) navigator.clipboard.writeText(realId);
              }}>
              {request.requestId ?? shortenId(request.requestId || request.id)}
            </h3>
            <p className="text-sm text-[#667085]">
              {t("components.table.fields.customer")}: {request.user.firstName} {request.user.lastName}
            </p>
          </div>
          {getStatusBadge(request.status)}
        </div >

        {/* Destination */}
        <div className="mb-4" >
          <h4 className="text-sm font-medium text-[#344054] mb-2">
            {t("components.table.fields.destination")}
          </h4>
          <div className="flex items-center justify-between gap-2 text-[#667085]">
            {(request.offerType === "flightOnly" || request.offerType === "fullPackage") && (
              <>
                <span>
                  {locale === "ar" ? request.from?.labelAr : request.from?.label}
                </span>
                <div>
                  {request.roundTrip ? <RoundTrip /> : <Airplane />}
                </div>
              </>
            )}
            <span>
              {locale === "ar" ? request.to?.labelAr : request.to?.label}
            </span>
          </div>
        </div >

        {/* Package Type and Travelers */}
        <div className="grid grid-cols-2 gap-4 mb-4" >
          <div>
            <h4 className="text-sm font-medium text-[#344054] mb-1">
              {t("components.table.fields.package_type")}
            </h4>
            <p className="text-sm text-[#667085]">{getPackageType(request.offerType)}</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-[#344054] mb-1">
              {t("components.table.fields.travelers")}
            </h4>
            <div className="flex gap-2 flex-col">
              {request.travelers.adult > 0 && (
                <div className="w-fit rounded-full flex items-center justify-center min-w-fit border border-[#E9D7FE] bg-[#F9F5FF] px-1.5 py-0.5 text-[10px] font-medium text-[#6941C6]">
                  {request.travelers.adult} {t("components.table.fields.adults_type")}
                </div>
              )}
              {request.travelers.children > 0 && (
                <div className="w-fit rounded-full flex items-center justify-center min-w-fit border border-[#B2DDFF] bg-[#EFF8FF] px-1.5 py-0.5 text-[10px] font-medium text-[#175CD3]">
                  {request.travelers.children} {t("components.table.fields.children_type")}
                </div>
              )}
              {request.travelers.infant > 0 && (
                <div className="w-fit rounded-full flex items-center justify-center min-w-fit border border-[#5E9EA6] bg-[#EFF8FF] px-1.5 py-0.5 text-[10px] font-medium text-[#5E9EA6]">
                  {request.travelers.infant} {t("components.table.fields.infants_type")}
                </div>
              )}
            </div>
          </div>
        </div >

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4 mb-4" >
          <div>
            <h4 className="text-sm font-medium text-[#344054] mb-1">
              {t("components.table.fields.start_date")}
            </h4>
            <p className="text-sm text-[#667085]">
              {request.startDate ? dateTimeFormatterLocale(new Date(request.startDate), locale) : "-"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-[#344054] mb-1">
              {t("components.table.fields.end_date")}
            </h4>
            <p className="text-sm text-[#667085]">
              {request.endDate ? dateTimeFormatterLocale(new Date(request.endDate), locale) : "-"}
            </p>
          </div>
        </div >

        {/* Expire Date and Countdown */}
        <div className="grid grid-cols-2 gap-4 mb-4" >
          <div>
            <h4 className="text-sm font-medium text-[#344054] mb-1">
              {t("components.table.fields.expireDate")}
            </h4>
            <p className="text-sm text-[#667085]">
              {request.expireDate ? dateTimeFormatterLocale(new Date(request.expireDate), locale) : "-"}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-[#344054] mb-1">
              {t("components.table.fields.expireOn")}
            </h4>
            <p className="text-sm text-[#667085]">
              <LiveCountdown
                minutesStr={request.latestResponseExpireDuration || ""}
                updatedAtStr={request.latestResponseUpdatedAt || ""}
              />
            </p>
          </div>
        </div >

        {/* Responses */}
        <div className="mb-4" >
          <h4 className="text-sm font-medium text-[#344054] mb-1">
            {t("components.table.fields.responses")}
          </h4>
          <div className={`rounded-md px-2 py-1 w-fit ${request.responseCount > 0
            ? "bg-[#F0FDF4] border border-[#BBF7D0]"
            : "bg-[#FEF2F2] border border-[#FECACA]"
            }`}>
            <p className={`text-sm font-medium w-fit ${request.responseCount > 0
              ? "text-[#166534]"
              : "text-[#DC2626]"
              }`}>
              {request.responseCount > 0
                ? t("components.table.fields.yes")
                : t("components.table.fields.no")}
            </p>
          </div>
        </div >


        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t border-[#D0D5DD]" >
          <Link href={`/${locale}/panel/requests/${request.id}`}>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Eye />
              {t("common.buttons.details")}
            </Button>
          </Link>

        </div >
      </div >
    </>
  );
}

export default function RequestsTable({ locale }: { locale: string }) {
  const t = useTranslations("translations");
  const [status, setStatus] = useState("");
  const [pagination, setPagination] = useState({ page: 1, take: 10 });
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState<{
    startDate: Date | undefined;
    endDate: Date | undefined;
  }>({
    startDate: undefined,
    endDate: undefined,
  });
  const [isDateRangeSet, setIsDateRangeSet] = useState(false);
  const [hasInitialData, setHasInitialData] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null
  );

  const statusOptions = [
    { label: t("components.table.fields.all"), value: "" },
    { label: t("components.table.fields.responded"), value: "responded" },
    { label: t("components.table.fields.not-responded"), value: "not-responded" },
    { label: t("components.table.fields.expired"), value: "expired" },
    { label: t("components.table.fields.closed"), value: "closed" },
    { label: t("components.table.fields.paid"), value: "paid" },
  ];

  const { mutate: removeRequest } = useRemoveRequest();

  const { data: requestsData, isLoading } = useRequests({
    page: pagination.page,
    take: pagination.take,
    searchTerm: debouncedSearchTerm,
    fromDate: dateRange.startDate,
    toDate: dateRange.endDate,
    status,
  });

  const handleDateRangeChange = (
    _: any,
    range: { startDate: Date | undefined; endDate: Date | undefined }
  ) => {
    setDateRange(range);
    setIsDateRangeSet(true);
  };

  const clearDateFilter = () => {
    setDateRange({ startDate: undefined, endDate: undefined });
    setIsDateRangeSet(false);
  };

  React.useEffect(() => {
    if (requestsData?.data && requestsData.data.length > 0 && !hasInitialData) {
      setHasInitialData(true);
    }
  }, [requestsData?.data, hasInitialData]);

  const handleNextPage = () => {
    if (requestsData?.meta?.hasNextPage) {
      setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
    }
  };

  const handlePreviousPage = () => {
    if (requestsData?.meta?.hasPreviousPage) {
      setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
    }
  };


  const handleConfirmDelete = async () => {
    if (!selectedRequestId) {
      return;
    }

    removeRequest(selectedRequestId, {
      onSuccess: () => {
        toast({
          variant: "success",
          description: t("common.message.item_removed"),
        });
      },
      onError: (error: any) => {
        console.error("Error deleting request:", error);
      },
    });

    setSelectedRequestId(null);
    await requestsData;
  };

  return (
    <div className="px-6 py-9">
      <div className="mb-5  w-full">
        <div className="mb-3">
          <StatusFilter
            title={t("components.table.fields.filter_by_status")}
            status={status}
            setStatus={setStatus}
            options={statusOptions}
          />
        </div>
        <div className="flex w-full flex-col xl:flex-row items-center gap-2 justify-between">
          {hasInitialData && (
            <form
              action=""
              className="w-full min-w-[200px] lg:w-1/3"
              onSubmit={(e) => e.preventDefault()}
            >
              <Input
                name="search"
                placeholder={t("common.buttons.search")}
                Icon={Search}
                IconClassName="ltr:left-4 rtl:right-4 flex items-center justify-center h-full top-0 bottom-0"
                className="ltr:pl-10 rtl:pr-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>

          )}



          {hasInitialData && (
            <div className="flex w-full justify-end gap-3 mt-3 lg:w-1/3 items-center">
              {isDateRangeSet && (
                <Button
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                  onClick={clearDateFilter}
                >
                  Clear Date Range
                </Button>
              )}
              <RangeDatePicker
                locale={locale}
                name="dateRange"
                range={dateRange}
                setValue={handleDateRangeChange}
                isDateRangeSet={isDateRangeSet}
              />
            </div>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Cards Grid */}
      {!isLoading && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-1 gap-2 overflow-x-auto">
            {requestsData?.data?.map((request: IRequestSchema) => (
              <RequestCard
                key={request.id}
                request={request}
                locale={locale}
              />
            ))}
          </div>

          {/* Empty State */}
          {(!requestsData?.data || requestsData.data.length === 0) && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">{t("common.message.no_requests_yet")}</p>
            </div>
          )}

          {/* Pagination */}
          {requestsData?.meta && requestsData?.meta?.pageCount > 1 && (
            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-gray-600">
                Showing {((requestsData?.meta?.page - 1) * requestsData.meta?.take) + 1} - {Math.min(requestsData.meta?.page * requestsData.meta?.take, requestsData.meta?.itemCount)} {t("common.pagination.of")} {requestsData.meta?.itemCount} results
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handlePreviousPage}
                  disabled={!requestsData.meta?.hasPreviousPage}
                >
                  {t("common.pagination.previous")}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleNextPage}
                  disabled={!requestsData.meta?.hasNextPage}
                >
                  {t("common.pagination.next")}
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!selectedRequestId}
        onOpenChange={() => setSelectedRequestId(null)}
      >
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {t("common.message.delete_title")}
            </DialogTitle>
            <DialogDescription>
              <p className="text-sm">{t("common.message.delete_des")}</p>
              <div className="mt-6 flex flex-col space-y-3">
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
                    onClick={handleConfirmDelete}
                  >
                    {t("common.buttons.delete")}
                  </Button>
                </DialogClose>
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    type="button"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB]"
                  >
                    {t("common.buttons.cancel")}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
