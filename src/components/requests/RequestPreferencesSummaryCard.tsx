"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Copy, ClipboardList } from "lucide-react";
import type {
  AccommodationPreferences,
  FlightPreferences,
} from "@/apis/request";
import AccommodationPreferencesCard from "./AccommodationPreferencesCard";
import FlightPreferencesCard from "./FlightPreferencesCard";
import { Button } from "@/components/common/button";

export interface RequestPreferencesSummaryCardProps {
  accommodationPreferences: AccommodationPreferences | null | undefined;
  flightPreferences: FlightPreferences | null | undefined;
  locale: string;
  onCopyToForm?: () => void;
  copyApplied?: boolean;
}

/**
 * Summary section at the top of the create-response form.
 * Displays accommodation and flight preferences from the parent request
 * and provides a one-click option to copy them into the response form.
 */
export default function RequestPreferencesSummaryCard({
  accommodationPreferences,
  flightPreferences,
  locale,
  onCopyToForm,
  copyApplied = false,
}: RequestPreferencesSummaryCardProps) {
  const t = useTranslations("translations");

  const hasAccommodation =
    accommodationPreferences &&
    (!!accommodationPreferences.hotelStar ||
      (Array.isArray(accommodationPreferences.accommodationType) &&
        accommodationPreferences.accommodationType.length > 0) ||
      !!accommodationPreferences.accommodationType ||
      (accommodationPreferences.roomPreferences?.length ?? 0) > 0 ||
      (accommodationPreferences.locationPreferences?.length ?? 0) > 0 ||
      !!accommodationPreferences.hotelRating);

  const hasFlight =
    flightPreferences &&
    ((flightPreferences.flightTypes?.length ?? 0) > 0 ||
      (flightPreferences.departureTimes?.length ?? 0) > 0 ||
      (flightPreferences.ticketClass?.length ?? 0) > 0);

  const hasAny = hasAccommodation || hasFlight;

  if (!hasAny) return null;

  return (
    <div
      className="mb-5 rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm"
      dir="auto"
    >
      <div className="mb-4 flex items-center justify-between border-b border-[#F2F4F7] pb-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F4F5] text-[#497D83]">
            <ClipboardList className="size-4" />
          </span>
          <h3 className="text-base font-semibold text-[#1A1A1E]">
            {t("components.table.fields.requestPreferences")}
          </h3>
        </div>
        {onCopyToForm && (
          <Button
            type="button"
            variant={copyApplied ? "secondary" : "outline"}
            size="sm"
            onClick={onCopyToForm}
          >
            <Copy className="size-4 ltr:mr-2 rtl:ml-2" />
            {copyApplied
              ? t("components.table.fields.preferencesCopied")
              : t("components.table.fields.copyPreferencesToForm")}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {hasAccommodation && (
          <AccommodationPreferencesCard
            preferences={accommodationPreferences}
            locale={locale}
          />
        )}
        {hasFlight && (
          <FlightPreferencesCard
            preferences={flightPreferences}
            locale={locale}
          />
        )}
      </div>
    </div>
  );
}
