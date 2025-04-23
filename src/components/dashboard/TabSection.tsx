"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import DashboardOffersTable from "../offers/DashboardOffersTable";
import DashboardRequestsTable from "../requests/DashboardRequestTable";

interface TabSectionProps {
  offersCount?: number;
  requestsCount?: number;
}

export function TabSection({
  offersCount,
  requestsCount,
}: TabSectionProps) {
  const [activeTab, setActiveTab] = useState("offers");
  const t = useTranslations("translations");
  const params = useParams();
  const locale = params.locale as string;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
      <div className="flex w-full justify-between">
        <div className="flex  mb-6 w-1/2">
          <button
            onClick={() => setActiveTab("offers")}
            className={`relative flex items-center justify-center bg-white px-4 py-2 w-1/2 text-[#497D83] ${activeTab === "offers"
              ? "border-b border-b-2 border-[#497D83]"
              : " border-b border-[#E4E7EC]"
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
            className={`relative flex items-center justify-center bg-white px-4 py-2 w-1/2 text-[#497D83]  ${activeTab === "requests"
              ? "border-b border-b-2 border-[#497D83]"
              : "border-b border-[#E4E7EC]"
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

        {/* <div>Date picker</div> */}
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
            <h3 className="text-lg font-medium">Latest Offers</h3>
            <DashboardOffersTable locale={locale} />
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Latest Requests</h3>
            <DashboardRequestsTable locale={locale} />
          </div>
        )}
      </motion.div>
    </div>
  );
}
