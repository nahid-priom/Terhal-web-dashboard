"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Airplane } from "../icons";
import type { FlightPreferences } from "@/apis/request";
import DetailCard from "./DetailCard";

/** Keys that exist in components.table.fields – only these are passed to t() to avoid MISSING_MESSAGE */
const KNOWN_PREFERENCE_KEYS = new Set([
  "direct",
  "transit",
  "morning",
  "afternoon",
  "evening",
  "night",
  "late_night",
  "early_morning",
  "economy",
  "premium_economy",
  "business",
  "first_class",
]);

function formatKeyAsLabel(key: string): string {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function translateKey(t: ReturnType<typeof useTranslations>, key: string): string {
  if (!KNOWN_PREFERENCE_KEYS.has(key)) return formatKeyAsLabel(key);
  const out = t(`components.table.fields.${key}` as Parameters<ReturnType<typeof useTranslations>>[0]);
  return out && typeof out === "string" ? out : formatKeyAsLabel(key);
}

const BADGE_CLASS =
  "inline-flex shrink-0 items-center rounded-full bg-[#E8F4F5] px-3 py-1.5 text-sm font-medium text-[#497D83]";

export default function FlightPreferencesCard({
  preferences,
  locale,
}: {
  preferences: FlightPreferences | null | undefined;
  locale: string;
}) {
  const t = useTranslations("translations");

  if (!preferences) return null;

  const flightTypes = preferences.flightTypes ?? [];
  const departureTimes = preferences.departureTimes ?? [];
  const ticketClass = preferences.ticketClass ?? [];

  const hasAny =
    flightTypes.length > 0 ||
    departureTimes.length > 0 ||
    ticketClass.length > 0;

  if (!hasAny) return null;

  return (
    <DetailCard
      title={t("components.table.fields.flightPreferences")}
      icon={<Airplane className="size-4" />}
    >
      <div className="flex flex-col gap-4">
        {flightTypes.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-[#667085]">
              {t("components.table.fields.flight_type")}
            </span>
            <div className="overflow-x-auto pb-1 md:overflow-visible" dir={locale === "ar" ? "rtl" : "ltr"}>
              <div className="flex min-w-0 gap-2 md:flex-wrap">
                {flightTypes.map((type, index) => (
                  <span key={`ft-${index}`} className={BADGE_CLASS}>
                    {translateKey(t, type)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        {departureTimes.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-[#667085]">
              {t("components.table.fields.departure")}
            </span>
            <div className="overflow-x-auto pb-1 md:overflow-visible" dir={locale === "ar" ? "rtl" : "ltr"}>
              <div className="flex min-w-0 gap-2 md:flex-wrap">
                {departureTimes.map((time, index) => (
                  <span key={`dt-${index}`} className={BADGE_CLASS}>
                    {translateKey(t, time)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        {ticketClass.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-[#667085]">
              {t("components.table.fields.class")}
            </span>
            <div className="overflow-x-auto pb-1 md:overflow-visible" dir={locale === "ar" ? "rtl" : "ltr"}>
              <div className="flex min-w-0 gap-2 md:flex-wrap">
                {ticketClass.map((cls, index) => (
                  <span key={`tc-${index}`} className={BADGE_CLASS}>
                    {translateKey(t, cls)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DetailCard>
  );
}
