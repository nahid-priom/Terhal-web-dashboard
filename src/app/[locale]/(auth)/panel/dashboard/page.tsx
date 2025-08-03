"use client";

import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";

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
import { usePdfExport } from "@/components/hooks/common/usePdfExport";
import { useToast } from "@/components/hooks/common/use-toast";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

/**
 * Dashboard Page Component with PDF Export Functionality
 * 
 * Features:
 * - Export entire dashboard as PDF using browser's print dialog (A3 format)
 * - Responsive design that adapts for print media
 * - Real-time notifications for export status
 * - Print-optimized styling for better PDF output
 * 
 * Usage:
 * Click the "Export PDF" button in the header to open a print-optimized view
 * in a new window. Use the browser's print function to save as PDF.
 */

export default function DashboardPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const t = useTranslations("translations");
  const { data: dashboardData } = useDashboard();
  const { exportToPdf } = usePdfExport();
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);

  // Fetch offers and requests counts
  const { data: offersData } = useOffers({
    page: 1,
    take: 1
  });

  const { data: requestsData } = useRequests({
    page: 1,
    take: 1
  });

  const handleExportPdf = async () => {
    setIsExporting(true);
    const dashboardElement = document.getElementById('dashboard-content');

    toast({
      title: 'Preparing PDF export...',
      description: 'Please wait while we generate your dashboard report.',
    });

    try {
      // Add PDF-specific styling class temporarily
      if (dashboardElement) {
        dashboardElement.classList.add('pdf-export-container');
      }

      const result = await exportToPdf('dashboard-content', {
        filename: `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: `Dashboard Report - ${new Date().toLocaleDateString()}`,
        format: 'a3',
        orientation: 'portrait',
        margin: 0.5,
        quality: 0.98
      });

      if (result.success) {
        toast({
          title: 'PDF Export Complete!',
          description: 'Your dashboard report has been downloaded successfully.',
          variant: 'success',
        });
      } else {
        toast({
          title: 'Export Failed',
          description: result.message,
          variant: 'error',
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: 'Export Error',
        description: 'Failed to export PDF. Please try again.',
        variant: 'error',
      });
    } finally {
      // Remove PDF-specific styling class
      if (dashboardElement) {
        dashboardElement.classList.remove('pdf-export-container');
      }
      setIsExporting(false);
    }
  };

  return (
    <>
      <div className="">
        <Header
          title={t("common.sidebar.home_label")}
          locale={locale}
          type="default"
          buttonLabel={isExporting ? "Exporting..." : "Export PDF"}
          buttonIcon={<Download className="w-4 h-4" />}
          onButtonClick={handleExportPdf}
        />
      </div>

      <div id="dashboard-content" className="px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Metrics Cards */}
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

        {/* Completed Responses and Top Offers */}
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

        {/* Tab Section and Offers Status */}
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

        {/* Offers Count */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.6 }}
        >
          <OffersCount />
        </motion.div>

        {/* Active Users */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.6 }}
        >
          <ActiveUsers />
        </motion.div>

        {/* Agency Response Time */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.9 }}
        >
          <AgencyResponseTime />
        </motion.div>

        {/* User Login Time */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 1.0 }}
        >
          <UserLoginTime />
        </motion.div>

        {/* Top Searched Cities and Dates */}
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