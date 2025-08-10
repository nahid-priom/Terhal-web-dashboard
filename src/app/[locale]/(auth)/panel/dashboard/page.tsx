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
import { useCompletedResponses } from "@/components/hooks/statistics/useComplatedResponses";
import { useOfferByStatus } from "@/components/hooks/statistics/useOfferByStatus";
import { useActiveUsers } from "@/components/hooks/statistics/useActiveUsers";
import { useAgencyResponseTime } from "@/components/hooks/statistics/useAgencyResponseTime";
import { useUserLoginTime } from "@/components/hooks/statistics/useUserLoginTime";
import { useTopSearchedCities } from "@/components/hooks/statistics/useTopSearchedCities";
import { useTopSearchedDates } from "@/components/hooks/statistics/useTopSearchedDates";
import { usePdfExport } from "@/components/hooks/common/usePdfExport";
import { useToast } from "@/components/hooks/common/use-toast";
import { captureChartsAsImages, waitForChartsToRender } from "@/utils/chartToImage";
import { usePdfExportStore } from "@/store/pdfExportStore";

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
  const { setPdfExportMode } = usePdfExportStore();

  // Fetch offers and requests counts
  const { data: offersData } = useOffers({
    page: 1,
    take: 1
  });

  const { data: requestsData } = useRequests({
    page: 1,
    take: 1
  });

  // Fetch chart data for PDF
  const { completedResponses: completedResponsesData } = useCompletedResponses("LAST_30_DAYS");
  const { data: offersStatusData } = useOfferByStatus();

  // Get current month dates for chart data
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  // Fetch additional chart data for PDF
  const { activeUsers: activeUsersData } = useActiveUsers({
    startDate: firstDayOfMonth.toISOString().split('T')[0],
    endDate: lastDayOfMonth.toISOString().split('T')[0]
  });

  const { responseTimeData: agencyResponseTimeData } = useAgencyResponseTime({
    startDate: firstDayOfMonth.toISOString().split('T')[0],
    endDate: lastDayOfMonth.toISOString().split('T')[0]
  });

  const { userLoginTime: userLoginTimeData } = useUserLoginTime({
    startDate: firstDayOfMonth.toISOString().split('T')[0],
    endDate: lastDayOfMonth.toISOString().split('T')[0]
  });

  const { data: topSearchedCitiesData } = useTopSearchedCities({
    startDate: firstDayOfMonth.toISOString().split('T')[0],
    endDate: lastDayOfMonth.toISOString().split('T')[0]
  });

  const { data: topSearchedDatesData } = useTopSearchedDates({
    startDate: firstDayOfMonth.toISOString().split('T')[0],
    endDate: lastDayOfMonth.toISOString().split('T')[0]
  });

  const handleExportPdf = async () => {
    setIsExporting(true);
    setPdfExportMode(true);

    toast({
      title: t("components.table.fields.exportingTitle"),
      description: t("components.table.fields.exportingDescription"),
      variant: 'success',
    });

    try {
      // Wait for all charts to render completely
      await waitForChartsToRender(3000);

      // Capture all charts as images
      const chartIds = [
        'completed-responses-chart',
        'top-offers-chart',
        'offers-status-chart',
        'tab-section-chart',
        'offers-count-chart',
        'active-users-chart',
        'agency-response-time-chart',
        'user-login-time-chart',
        'top-searched-cities-chart',
        'top-searched-dates-chart'
      ];

      const chartImages = await captureChartsAsImages(chartIds, {
        scale: 2,
        backgroundColor: '#ffffff'
      });

      console.log('Captured chart images:', chartImages.map(img => ({ id: img.id, width: img.width, height: img.height })));
      // Prepare dashboard data for PDF
      const pdfData = {
        activeRequests: dashboardData?.activeRequests || 0,
        requestResponses: dashboardData?.requestResponses || 0,
        directOffers: dashboardData?.directOffers || 0,
        offersCount: offersData?.meta?.itemCount || 0,
        requestsCount: requestsData?.meta?.itemCount || 0,
        chartImages: chartImages,
        chartData: {
          completedResponses: completedResponsesData ? {
            labels: completedResponsesData.chartData?.map((item: any) => {
              const date = new Date(item.date);
              return date.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
                day: 'numeric',
                month: 'short'
              });
            }) || [],
            datasets: [{
              label: 'Completed Responses',
              data: completedResponsesData.chartData?.map((item: any) => item.count) || [],
              borderColor: 'rgb(99, 102, 241)',
              backgroundColor: 'rgba(99, 102, 241, 0.1)',
            }]
          } : null,
          offersStatus: offersStatusData ? {
            labels: ['Active', 'Inactive'],
            datasets: [{
              label: 'Offers Status',
              data: [offersStatusData.active || 0, offersStatusData.deactive || 0],
              backgroundColor: ['#10b981', '#ef4444'],
            }]
          } : null,
          activeUsers: activeUsersData ? {
            labels: activeUsersData.rawData?.map((item: any) => {
              const date = new Date(item.date);
              return date.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
                day: 'numeric',
                month: 'short'
              });
            }) || [],
            datasets: [{
              label: 'Active Users',
              data: activeUsersData.rawData?.map((item: any) => item.count) || [],
              borderColor: 'rgb(34, 197, 94)',
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
            }]
          } : null,
          agencyResponseTime: agencyResponseTimeData ? {
            labels: agencyResponseTimeData.rawData?.map((item: any) => item.agencyName || 'Unknown Agency') || [],
            datasets: [{
              label: 'Response Time (hours)',
              data: agencyResponseTimeData.rawData?.map((item: any) =>
                Math.round((item.averageResponseTime || 0) / 3600 * 100) / 100
              ) || [],
              borderColor: 'rgb(245, 158, 11)',
              backgroundColor: 'rgba(245, 158, 11, 0.1)',
            }]
          } : null,
          userLoginTime: userLoginTimeData ? {
            labels: userLoginTimeData.chartData?.labels || [],
            datasets: [{
              label: 'Login Count',
              data: userLoginTimeData.chartData?.datasets?.[0]?.data || [],
              borderColor: 'rgb(168, 85, 247)',
              backgroundColor: 'rgba(168, 85, 247, 0.1)',
            }]
          } : null,
          topSearchedCities: topSearchedCitiesData ? {
            labels: topSearchedCitiesData.from?.map((item: any) => item.city) || [],
            datasets: [{
              label: 'Search Count',
              data: topSearchedCitiesData.from?.map((item: any) => item.count) || [],
              borderColor: 'rgb(236, 72, 153)',
              backgroundColor: 'rgba(236, 72, 153, 0.1)',
            }]
          } : null,
          topSearchedDates: topSearchedDatesData ? {
            labels: topSearchedDatesData.from?.map((item: any) => item.date) || [],
            datasets: [{
              label: 'Search Count',
              data: topSearchedDatesData.from?.map((item: any) => item.count) || [],
              borderColor: 'rgb(59, 130, 246)',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
            }]
          } : null,
        }
      };

      console.log('PDF Data being sent:', pdfData);

      const result = await exportToPdf('dashboard-content', {
        filename: `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: `Dashboard Report - ${new Date().toLocaleDateString()}`,
        format: 'a3',
        orientation: 'portrait',
        margin: 0.5,
        quality: 0.98,
        locale: locale
      }, pdfData);

      if (result.success) {
        toast({
          title: t("components.table.fields.exportingComplete"),
          description: t("components.table.fields.exportingDescriptionComplete"),
          variant: 'success',
        });
      } else {
        toast({
          title: t("components.table.fields.exportFailed"),
          description: result.message,
          variant: 'error',
        });
      }
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: t("components.table.fields.exportFailed"),
        description: t("components.table.fields.exportFailedDescription"),
        variant: 'error',
      });
    } finally {
      setIsExporting(false);
      setPdfExportMode(false);
    }
  };

  return (
    <>
      <div className="">
        <Header
          title={t("common.sidebar.home_label")}
          locale={locale}
          type="default"
          buttonLabel={isExporting ? t("common.buttons.exporting") : t("common.buttons.export_pdf")}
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
            <div id="completed-responses-chart">
              <CompletedResponses />
            </div>
          </motion.div>
          <motion.div {...fadeInUp} transition={{ delay: 0.5 }}>
            <div id="top-offers-chart">
              <TopOffers />
            </div>
          </motion.div>
        </div>

        {/* Tab Section and Offers Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            className="lg:col-span-2"
            {...fadeInUp}
            transition={{ delay: 0.8 }}
          >
            <div id="tab-section-chart">
              <TabSection
                offersCount={offersData?.meta?.itemCount || 0}
                requestsCount={requestsData?.meta?.itemCount || 0}
              />
            </div>
          </motion.div>

          <motion.div
            {...fadeInUp}
            transition={{ delay: 0.7 }}
          >
            <div id="offers-status-chart">
              <OffersStatus />
            </div>
          </motion.div>
        </div>

        {/* Offers Count */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.6 }}
        >
          <div id="offers-count-chart">
            <OffersCount />
          </div>
        </motion.div>

        {/* Active Users */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.6 }}
        >
          <div id="active-users-chart">
            <ActiveUsers />
          </div>
        </motion.div>

        {/* Agency Response Time */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 0.9 }}
        >
          <div id="agency-response-time-chart">
            <AgencyResponseTime />
          </div>
        </motion.div>

        {/* User Login Time */}
        <motion.div
          {...fadeInUp}
          transition={{ delay: 1.0 }}
        >
          <div id="user-login-time-chart">
            <UserLoginTime />
          </div>
        </motion.div>

        {/* Top Searched Cities and Dates */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            {...fadeInUp}
            transition={{ delay: 1.1 }}
          >
            <div id="top-searched-cities-chart">
              <TopSearchedCities />
            </div>
          </motion.div>
          <motion.div
            {...fadeInUp}
            transition={{ delay: 1.1 }}
          >
            <div id="top-searched-dates-chart">
              <TopSearchedDates />
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}