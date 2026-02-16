"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import DashboardOffersTable from "../offers/DashboardOffersTable";
import DashboardRequestsTable from "../requests/DashboardRequestTable";
import { usePdfExportStore } from "@/store/pdfExportStore";

interface TabSectionProps {
  offersCount?: number;
  requestsCount?: number;
  hideSearch?: boolean; // New prop to hide search input for PDF export
}

export function TabSection({
  offersCount,
  requestsCount,
  hideSearch = false,
}: TabSectionProps) {
  const [activeTab, setActiveTab] = useState("offers");
  const t = useTranslations("translations");
  const params = useParams();
  const locale = (params?.locale ?? 'en') as string;
  const { isPdfExportMode } = usePdfExportStore();

  // Hide search input when in PDF export mode or when explicitly requested
  const shouldHideSearch = hideSearch || isPdfExportMode;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
      <div className="flex mb-6 border-b border-[#E4E7EC] relative">
        <button
          onClick={() => setActiveTab("offers")}
          className={`relative flex items-center gap-2 justify-center px-6 py-3 font-medium transition-colors duration-200 ${activeTab === "offers"
            ? "text-[#497D83] border-b-2 border-[#497D83] -mb-px"
            : "text-[#6B7280] hover:text-[#497D83]"
            }`}
        >
          <span>{t("common.sidebar.offers_label")}</span>
          {offersCount && offersCount > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs font-medium border border-[#375E62] bg-[#DEEBED] text-[#375E62] rounded-full">
              {offersCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("requests")}
          className={`relative flex items-center gap-2  justify-center px-6 py-3 font-medium transition-colors duration-200 ${activeTab === "requests"
            ? "text-[#497D83] border-b-2 border-[#497D83] -mb-px"
            : "text-[#6B7280] hover:text-[#497D83]"
            }`}
        >
          <span>{t("common.sidebar.request_label")}</span>
          {requestsCount && requestsCount > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs font-medium border border-[#375E62] bg-[#DEEBED] text-[#375E62] rounded-full">
              {requestsCount}
            </span>
          )}
        </button>
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="min-h-[200px]"
      >
        {activeTab === "offers" ? (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">{t("components.table.fields.latest_offers")}</h3>
            <DashboardOffersTable locale={locale} hideSearch={shouldHideSearch} />
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">{t("components.table.fields.latest_requests")}</h3>
            <DashboardRequestsTable locale={locale} hideSearch={shouldHideSearch} />
          </div>
        )}
      </motion.div>
    </div>
  );
}
