"use client";

import { useTranslations } from "next-intl";
import React from "react";
import { motion } from "framer-motion";

import { Header } from "@/components/common/header";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Users, FileText, Building } from "lucide-react";
import { CompletedResponses } from "@/components/dashboard/CompletedResponses";
import { TopOffers } from "@/components/dashboard/TopOffers";
import { OffersStatus } from "@/components/dashboard/OffersStatus";
import { TabSection } from "@/components/dashboard/TabSection";
import { ActiveUsers } from "@/components/dashboard/ActiveUsers";
import { AgencyResponseTime } from "@/components/dashboard/AgencyResponseTime";
import { UserLoginTime } from "@/components/dashboard/UserLoginTime";
import { OffersCount } from "@/components/dashboard/OffersCount";
import { TopSearchedCities } from "@/components/dashboard/TopSearchedCities";
import { TopSearchedDates } from "@/components/dashboard/TopSearchedDates";
import { useDashboard } from "@/components/hooks/statistics/useDashboard";
import { useOffers } from "@/components/hooks/offers/useOffers";
import { useRequests } from "@/components/hooks/requests/useRequests";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

export default function DashboardPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations("translations");
  const { data: dashboardData } = useDashboard();

  // Fetch offers and requests counts
  const { data: offersData } = useOffers({
    page: 1,
    take: 1
  });

  const { data: requestsData } = useRequests({
    page: 1,
    take: 1
  });

  return (
    <>
      <Header
        title={t("common.sidebar.home_label")}
        locale={locale}
        type="default"
      />

      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <motion.div {...fadeInUp} transition={{ delay: 0.1 }}>
            <MetricCard
              icon={
                <Users className="w-6 h-6 text-primary transition-colors duration-200 group-hover:text-primary/80" />
              }
              title={t("pages.dashboard.active_requests")}
              value={dashboardData?.activeRequests ?? 0}
            />
          </motion.div>

          <motion.div {...fadeInUp} transition={{ delay: 0.2 }}>
            <MetricCard
              icon={
                <FileText className="w-6 h-6 text-primary transition-colors duration-200 group-hover:text-primary/80" />
              }
              title={t("pages.dashboard.total_responses")}
              value={dashboardData?.requestResponses ?? 0}
            />
          </motion.div>

          <motion.div {...fadeInUp} transition={{ delay: 0.3 }}>
            <MetricCard
              icon={
                <Building className="w-6 h-6 text-primary transition-colors duration-200 group-hover:text-primary/80" />
              }
              title={t("pages.dashboard.all_offers")}
              value={dashboardData?.directOffers ?? 0}
            />
          </motion.div>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            className="lg:col-span-2"
            {...fadeInUp}
            transition={{ delay: 0.4 }}
          >
            <CompletedResponses />
          </motion.div>
          <motion.div {...fadeInUp} transition={{ delay: 0.5 }}>
            <TopOffers />
          </motion.div>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            className="lg:col-span-2"
            {...fadeInUp}
            transition={{ delay: 0.8 }}
          >
            <TabSection
              offersCount={offersData?.meta?.itemCount || 0}
              requestsCount={requestsData?.meta?.itemCount || 0}
            />
          </motion.div>

          <motion.div
            {...fadeInUp}
            transition={{ delay: 0.7 }}
          >
            <OffersStatus />
          </motion.div>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.6 }}
        >
          <OffersCount />
        </motion.div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.6 }}
        >
          <ActiveUsers />
        </motion.div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.9 }}
        >
          <AgencyResponseTime />
        </motion.div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <motion.div
          {...fadeInUp}
          transition={{ delay: 1.0 }}
        >
          <UserLoginTime />
        </motion.div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            {...fadeInUp}
            transition={{ delay: 1.1 }}
          >
            <TopSearchedCities />
          </motion.div>
          <motion.div
            {...fadeInUp}
            transition={{ delay: 1.1 }}
          >
            <TopSearchedDates />
          </motion.div>
        </div>
      </div>
    </>
  );
}
