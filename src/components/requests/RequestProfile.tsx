"use client";
import Image from "next/image";
import { useTranslations } from "next-intl";
import React from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { dateFormatterLocale } from "@/utils/locale-date";
import {
  Buliding,
  Departure,
  Home,
  RoundTrip,
  Star,
} from "../icons";
import { HotelRating } from "@/types/hotelEnums";
import { useRequestLog } from "@/components/hooks/requests/useRequestLog";
import { useRequest } from "../hooks/requests/useRequest";
import AccommodationPreferencesCard from "./AccommodationPreferencesCard";
import FlightPreferencesCard from "./FlightPreferencesCard";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.07, ease: EASE },
  }),
};

const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.35, ease: EASE },
  },
};

function Card({
  children,
  className = "",
  custom = 0,
}: {
  children: React.ReactNode;
  className?: string;
  custom?: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={custom}
      initial="hidden"
      animate="visible"
      className={`rounded-2xl border border-[#F2F4F7] bg-white shadow-sm ${className}`}
    >
      {children}
    </motion.div>
  );
}

function StatCard({
  label,
  value,
  custom,
}: {
  label: string;
  value?: number;
  custom: number;
}) {
  return (
    <Card custom={custom} className="p-5">
      <p className="mb-2 text-xs font-medium uppercase tracking-widest text-[#667085]">
        {label}
      </p>
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: custom * 0.07 + 0.2, duration: 0.35 }}
        className="text-3xl font-semibold text-[#1A1A1E]"
      >
        {value ?? "—"}
      </motion.p>
    </Card>
  );
}

function InfoCell({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <p className="text-xs font-medium uppercase tracking-widest text-[#667085]">
        {label}
      </p>
      <div className="text-sm font-semibold text-[#1A1A1E]">{children}</div>
    </div>
  );
}

const statusStyles: { [key: string]: { dot: string; badge: string; text: string } | undefined } = {
  pending: {
    dot: "bg-[#F79009]",
    badge: "bg-[#FFFAEB] border-[#FEF0C7]",
    text: "text-[#B54708]",
  },
  approved: {
    dot: "bg-[#12B76A]",
    badge: "bg-[#ECFDF3] border-[#ABEFC6]",
    text: "text-[#027A48]",
  },
  rejected: {
    dot: "bg-[#F04438]",
    badge: "bg-[#FEF3F2] border-[#FECDCA]",
    text: "text-[#B42318]",
  },
  default: {
    dot: "bg-[#5E9EA6]",
    badge: "bg-[#F0F9FF] border-[#BAE8FF]",
    text: "text-[#026AA2]",
  },
};

function getStatus(status?: string): { dot: string; badge: string; text: string } {
  return statusStyles[status ?? ""] ?? statusStyles["default"]!;
}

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

  const adultCount = request?.travelers?.adult ?? 0;
  const childCount = request?.travelers?.children ?? 0;
  const infantCount = request?.travelers?.infant ?? 0;
  const travelerLabels: string[] = [];
  if (adultCount > 0)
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

  const st = getStatus(request?.status);
  const isAdmin =
    typeof window !== "undefined" && localStorage.getItem("role") === "admin";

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
            </Card>

            {/* Info grid */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3"
            >
              {request?.dateOption === "MONTH_DURATION" && (
                <>
                  <motion.div variants={fadeUp}>
                    <Card className="p-4 h-full">
                      <InfoCell label={t("components.table.fields.month")}>
                        {request.month}
                      </InfoCell>
                    </Card>
                  </motion.div>
                  <motion.div variants={fadeUp}>
                    <Card className="p-4 h-full">
                      <InfoCell
                        label={t("components.table.fields.durationInDays")}
                      >
                        {request.durationInDays}
                      </InfoCell>
                    </Card>
                  </motion.div>
                </>
              )}
              {request?.dateOption === "EXACT_DATES" && (
                <>
                  <motion.div variants={fadeUp}>
                    <Card className="p-4 h-full">
                      <InfoCell
                        label={t("components.table.fields.start_date")}
                      >
                        {request?.startDate
                          ? dateFormatterLocale(
                            new Date(request.startDate),
                            locale
                          )
                          : "—"}
                      </InfoCell>
                    </Card>
                  </motion.div>
                  <motion.div variants={fadeUp}>
                    <Card className="p-4 h-full">
                      <InfoCell label={t("components.table.fields.end_date")}>
                        {request?.endDate
                          ? dateFormatterLocale(
                            new Date(request.endDate),
                            locale
                          )
                          : "—"}
                      </InfoCell>
                    </Card>
                  </motion.div>
                </>
              )}
              <motion.div variants={fadeUp}>
                <Card className="p-4 h-full">
                  <InfoCell label={t("components.table.fields.expireDate")}>
                    {request?.expireDate
                      ? dateFormatterLocale(
                        new Date(request.expireDate),
                        locale
                      )
                      : "—"}
                  </InfoCell>
                </Card>
              </motion.div>
              <motion.div variants={fadeUp}>
                <Card className="p-4 h-full">
                  <InfoCell
                    label={t("components.table.fields.numberOfTravelers")}
                  >
                    {travelerLabels.join(", ") || "—"}
                  </InfoCell>
                </Card>
              </motion.div>
              <motion.div variants={fadeUp}>
                <Card className="p-4 h-full">
                  <InfoCell label={t("components.table.fields.package_type")}>
                    {request?.offerType === "hotelOnly" &&
                      t("components.table.fields.only_hotel")}
                    {request?.offerType === "flightOnly" &&
                      t("components.table.fields.only_flight")}
                    {request?.offerType === "fullPackage" &&
                      t("components.table.fields.full_package")}
                  </InfoCell>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* ── BUDGET ROW ── */}
        {(request?.startBudget !== undefined ||
          request?.endBudget !== undefined) && (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 gap-4 lg:w-1/2"
            >
              {request?.startBudget !== undefined && (
                <motion.div variants={fadeUp}>
                  <Card className="p-5">
                    <InfoCell
                      label={t("components.table.fields.startBudget")}
                    >
                      <span className="text-xl font-bold text-[#1A1A1E]">
                        {request.startBudget}
                      </span>
                    </InfoCell>
                  </Card>
                </motion.div>
              )}
              {request?.endBudget !== undefined && (
                <motion.div variants={fadeUp}>
                  <Card className="p-5">
                    <InfoCell label={t("components.table.fields.endBudget")}>
                      <span className="text-xl font-bold text-[#1A1A1E]">
                        {request.endBudget}
                      </span>
                    </InfoCell>
                  </Card>
                </motion.div>
              )}
            </motion.div>
          )}

        {/* ── HOTEL PREFERENCES ── */}
        {request?.offerType !== "flightOnly" && (
          <Card custom={4} className="overflow-hidden">
            {/* Section header */}
            <div className="flex items-center gap-3 border-b border-[#E4E7EC] bg-[#F9FAFB] px-6 py-4">
              <div className="flex size-8 items-center justify-center rounded-lg bg-[#EDF6F7] text-[#5E9EA6]">
                <Buliding />
              </div>
              <h3 className="font-semibold text-[#1A1A1E]">
                {t("components.table.fields.whatIncludesInHotel")}
              </h3>
            </div>

            <div className="p-6">
              {request?.accommodationPreferences ? (
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-wrap gap-2"
                >
                  {request.accommodationPreferences.accommodationType && (
                    <motion.div
                      variants={scaleIn}
                      className="flex items-center gap-2 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2 hover:border-[#5E9EA6]/40 hover:bg-[#EDF6F7] transition-colors duration-200"
                    >
                      <span className="text-[#5E9EA6]">
                        <Buliding />
                      </span>
                      <span className="text-sm font-medium text-[#344054]">
                        {t("components.table.fields.type_of_room")}:{" "}
                        <span className="text-[#1A1A1E]">
                          {request.accommodationPreferences.accommodationType}
                        </span>
                      </span>
                    </motion.div>
                  )}
                  {request.accommodationPreferences.hotelStar && (
                    <motion.div
                      variants={scaleIn}
                      className="flex items-center gap-2 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2 hover:border-[#5E9EA6]/40 hover:bg-[#EDF6F7] transition-colors duration-200"
                    >
                      <span className="text-[#5E9EA6]">
                        <Star />
                      </span>
                      <span className="text-sm font-medium text-[#344054]">
                        {t("components.table.fields.hotelRating")}:{" "}
                        <span className="text-[#1A1A1E]">
                          {t(
                            `components.table.fields.${request.accommodationPreferences.hotelStar}` as any
                          )}
                        </span>
                      </span>
                    </motion.div>
                  )}
                  {request.accommodationPreferences.hotelRating ===
                    HotelRating.TOP_RATED && (
                      <motion.div
                        variants={scaleIn}
                        className="flex items-center gap-2 rounded-full border border-[#E4E7EC] bg-[#FFFAEB] px-4 py-2"
                      >
                        <Star />
                        <span className="text-sm font-medium text-[#B54708]">
                          {t("components.table.fields.top_rated")}
                        </span>
                      </motion.div>
                    )}
                  {request.accommodationPreferences.roomPreferences?.map(
                    (pref, i) => (
                      <motion.div
                        key={i}
                        variants={scaleIn}
                        className="flex items-center gap-2 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2 hover:border-[#5E9EA6]/40 hover:bg-[#EDF6F7] transition-colors duration-200"
                      >
                        <span className="text-[#5E9EA6]">
                          <Home />
                        </span>
                        <span className="text-sm font-medium text-[#344054]">
                          {t("components.table.fields.room")}:{" "}
                          <span className="text-[#1A1A1E]">
                            {t(
                              `components.table.fields.${pref}` as any
                            )}
                          </span>
                        </span>
                      </motion.div>
                    )
                  )}
                  {(request.accommodationPreferences.locationPreferences
                    ?.length ?? 0) > 0 && (
                      <motion.div
                        variants={scaleIn}
                        className="flex items-center gap-2 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2 hover:border-[#5E9EA6]/40 hover:bg-[#EDF6F7] transition-colors duration-200"
                      >
                        <span className="text-[#5E9EA6]">
                          <Buliding />
                        </span>
                        <span className="text-sm font-medium text-[#344054]">
                          {t("components.table.fields.where_is_your_hotel")}:{" "}
                          <span className="text-[#1A1A1E]">
                            {request.accommodationPreferences.locationPreferences
                              ?.map((p) =>
                                t(`components.table.fields.${p}` as any)
                              )
                              .join(", ")}
                          </span>
                        </span>
                      </motion.div>
                    )}
                </motion.div>
              ) : (
                <p className="text-center text-sm text-[#667085] py-4">
                  {t("components.table.fields.no_hotel_inclusion_details")}
                </p>
              )}
            </div>
          </Card>
        )}

        {/* ── STATS ROW ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            label={t("components.table.fields.totalRequests")}
            value={requestLog?.totalRequests}
            custom={5}
          />
          <StatCard
            label={t("components.table.fields.paidRequests")}
            value={requestLog?.paidRequests}
            custom={6}
          />
          <StatCard
            label={t("components.table.fields.paidOfferInvoices")}
            value={requestLog?.paidOfferInvoices}
            custom={7}
          />
        </div>

        {/* ── NOTE ── */}
        {request?.description && (
          <Card custom={8} className="overflow-hidden">
            <div className="flex items-center gap-3 border-b border-[#E4E7EC] bg-[#F9FAFB] px-6 py-4">
              <h3 className="font-semibold text-[#1A1A1E]">
                {t("components.table.fields.note")}
              </h3>
            </div>
            <p className="p-6 text-sm leading-relaxed text-[#51525C]">
              {request.description}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}