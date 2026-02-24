"use client";

import React from "react";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { City, Dollar, TicketHotel, Timer } from "../icons";
import type { IRequestSchema } from "@/apis/request";

function getStatusColor(status: string): string {
  switch (status?.toLowerCase()) {
    case "paid":
      return "bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]";
    case "expired":
    case "closed":
      return "bg-[#FEF3F2] text-[#B42318] border-[#FECDCA]";
    default:
      return "bg-[#E8F4F5] text-[#497D83] border-[#B5E8ED]";
  }
}

const sectionDivider = "border-b border-[#F2F4F7]";
const iconWrapper = "flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F4F5] text-[#497D83] transition-colors group-hover:bg-[#D5EDEF]";

interface CustomerRequestSummaryCardProps {
  request: IRequestSchema | undefined;
  t: (key: string) => string;
  locale: string;
  budgetLabel: string | null;
  fromLabel?: string;
  toLabel?: string;
  showTripRoute: boolean;
}

export default function CustomerRequestSummaryCard({
  request,
  t,
  locale,
  budgetLabel,
  fromLabel,
  toLabel,
  showTripRoute,
}: CustomerRequestSummaryCardProps) {
  if (!request) return null;

  const startDate =
    request.startDate &&
    dateWithMonthFormatterLocale(new Date(request.startDate), locale);
  const endDate =
    request.endDate &&
    dateWithMonthFormatterLocale(new Date(request.endDate), locale);
  const statusColor = getStatusColor(request.status);
  const packageLabel =
    request.offerType === "hotelOnly"
      ? t("components.table.fields.only_hotel")
      : request.offerType === "flightOnly"
        ? t("components.table.fields.only_flight")
        : request.offerType === "fullPackage"
          ? t("components.table.fields.full_package")
          : null;

  return (
    <div
      className="rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
      dir="auto"
    >
      {/* Header: Customer Request + Status badge */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#F2F4F7] pb-3">
        <h3 className="text-base font-semibold text-[#1A1A1E]">
          {t("components.table.fields.customerRequest")}
        </h3>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${statusColor}`}
        >
          <span className="size-1.5 rounded-full bg-current opacity-80" />
          {request.status}
        </span>
      </div>

      <div className="space-y-0 text-[#344054]">
        {/* Destination: FROM and TO side by side (e.g. BSH · brighton, JDZ · jingdezhen) */}
        {showTripRoute && (fromLabel || toLabel) && (
          <div className={`group py-3 ${sectionDivider}`}>
            <div className="flex items-start gap-3">
              <span className={iconWrapper}>
                <City className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-[#667085]">
                  {t("components.table.fields.from_where")} · {t("components.table.fields.to_where")}
                </p>
                <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {fromLabel && (
                    <span className="text-sm font-semibold text-[#1A1A1E]">
                  {fromLabel && toLabel && (
                    <span className="text-[#98A2B3]" aria-hidden>
                      →
                    </span>
                  )}
                      {request.from?.code} · {fromLabel}
                    </span>
                  )}
                  {toLabel && (
                    <span className="text-sm font-semibold text-[#1A1A1E]">
                      {request.to?.code} · {toLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Date: START DATE | END DATE two columns */}
        {(startDate || endDate) && (
          <div className={`group py-3 ${sectionDivider}`}>
            <div className="flex items-start gap-3">
              <span className={iconWrapper}>
                <Timer className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-[#667085]">
                  {t("components.table.fields.start_date")} · {t("components.table.fields.end_date")}
                </p>
                <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {startDate && (
                    <span className="text-sm font-medium text-[#1A1A1E]">{startDate}</span>
                  )}
                  {endDate && (
                    <span className="text-sm font-medium text-[#1A1A1E]">{endDate}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Budget: price range with currency */}
        {budgetLabel != null && (
          <div className={`group py-3 ${sectionDivider}`}>
            <div className="flex items-center gap-3">
              <span className={iconWrapper}>
                <Dollar className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-[#667085]">
                  {t("components.table.fields.startBudget")} – {t("components.table.fields.endBudget")}
                </p>
                <p className="mt-1 text-base font-semibold text-[#497D83]">{budgetLabel}</p>
              </div>
            </div>
          </div>
        )}

        {/* Package type */}
        {packageLabel && (
          <div className="group py-3">
            <div className="flex items-center gap-3">
              <span className={iconWrapper}>
                <TicketHotel className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-[#667085]">
                  {t("components.table.fields.package_type")}
                </p>
                <p className="mt-1 text-sm font-medium text-[#1A1A1E]">{packageLabel}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
