"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Buliding, Home, Star } from "../icons";
import type { AccommodationPreferences as AccommodationPreferencesType } from "@/apis/request";
import DetailCard from "./DetailCard";

/** Keys that exist in components.table.fields – only these are passed to t() to avoid MISSING_MESSAGE */
const KNOWN_PREFERENCE_KEYS = new Set([
  "hotel",
  "resort",
  "apartment",
  "4_star",
  "5_star",
  "balcony",
  "ocean_view",
  "mountain_view",
  "garden_view",
  "pool_view",
  "city_view",
  "river_view",
  "lake_view",
  "downtown",
  "near_city_centre",
  "beach_front",
  "mountain_area",
  "top_rated",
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
  "inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F2F4F7] px-3 py-1.5 text-sm font-medium text-[#667085]";

export default function AccommodationPreferencesCard({
  preferences,
  locale,
}: {
  preferences: AccommodationPreferencesType | null | undefined;
  locale: string;
}) {
  const t = useTranslations("translations");
  if (!preferences) return null;

  const hasHotelStar = !!preferences.hotelStar;
  const accommodationTypes = Array.isArray(preferences.accommodationType)
    ? preferences.accommodationType
    : preferences.accommodationType
      ? [preferences.accommodationType]
      : [];
  const roomPrefs = preferences.roomPreferences ?? [];
  const locationPrefs = preferences.locationPreferences ?? [];
  const hasHotelRating = !!preferences.hotelRating;

  const hasAny =
    hasHotelStar ||
    accommodationTypes.length > 0 ||
    roomPrefs.length > 0 ||
    locationPrefs.length > 0 ||
    hasHotelRating;

  if (!hasAny) return null;

  const starLabel = hasHotelStar ? translateKey(t, preferences.hotelStar!) : "";
  const typeLabels = accommodationTypes.map((x) => translateKey(t, x));
  const summaryParts: string[] = [];
  if (starLabel) summaryParts.push(starLabel);
  if (typeLabels.length) summaryParts.push(typeLabels.join(" · "));
  const sectionSummary = summaryParts.length > 0 ? summaryParts.join(" · ") : null;

  return (
    <DetailCard
      title={t("components.table.fields.hotelPreferences")}
      icon={<Star className="size-4" />}
    >
      {sectionSummary && (
        <p className="mb-4 text-sm font-medium text-[#497D83]">{sectionSummary}</p>
      )}
      <div className="flex flex-col gap-4">
        {hasHotelStar && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-[#667085]">
              {t("components.table.fields.hotelRating")}
            </span>
            <div className="overflow-x-auto pb-1 md:overflow-visible" dir={locale === "ar" ? "rtl" : "ltr"}>
              <div className="flex min-w-0 gap-2 md:flex-wrap">
                <span className={BADGE_CLASS}>
                  <Star className="size-3.5 shrink-0" />
                  {translateKey(t, preferences.hotelStar!)}
                </span>
              </div>
            </div>
          </div>
        )}
        {accommodationTypes.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-[#667085]">
              {t("components.table.fields.type_of_room")}
            </span>
            <div className="overflow-x-auto pb-1 md:overflow-visible" dir={locale === "ar" ? "rtl" : "ltr"}>
              <div className="flex min-w-0 gap-2 md:flex-wrap">
                {accommodationTypes.map((type, index) => (
                  <span key={`acc-${index}`} className={BADGE_CLASS}>
                    <Buliding className="size-3.5 shrink-0" />
                    {translateKey(t, type)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        {roomPrefs.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-[#667085]">
              {t("components.table.fields.room")}
            </span>
            <div className="overflow-x-auto pb-1 md:overflow-visible" dir={locale === "ar" ? "rtl" : "ltr"}>
              <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 md:flex md:flex-wrap">
                {roomPrefs.map((pref, index) => (
                  <span key={`room-${index}`} className={BADGE_CLASS}>
                    <Home className="size-3.5 shrink-0" />
                    {translateKey(t, pref)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        {locationPrefs.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-[#667085]">
              {t("components.table.fields.where_is_your_hotel")}
            </span>
            <div className="overflow-x-auto pb-1 md:overflow-visible" dir={locale === "ar" ? "rtl" : "ltr"}>
              <div className="flex min-w-0 gap-2 md:flex-wrap">
                {locationPrefs.map((p, index) => (
                  <span key={`loc-${index}`} className={BADGE_CLASS}>
                    <Buliding className="size-3.5 shrink-0" />
                    {translateKey(t, p)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        {hasHotelRating && preferences.hotelRating !== preferences.hotelStar && (
          <div>
            <div className="flex flex-wrap gap-2">
              <span className={BADGE_CLASS}>
                <Star className="size-3.5 shrink-0" />
                {translateKey(t, preferences.hotelRating!)}
              </span>
            </div>
          </div>
        )}
      </div>
    </DetailCard>
  );
}
