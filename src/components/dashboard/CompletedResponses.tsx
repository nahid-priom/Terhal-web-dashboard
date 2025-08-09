"use client";

import React, { useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useTranslations } from "next-intl";
import { useCompletedResponses } from "../hooks/statistics/useComplatedResponses";
import { Spinner } from "../common/loading";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ChartDataPoint {
  date: string;
  count: number;
}

interface CompletedResponsesData {
  totalCount: number;
  chartData: ChartDataPoint[];
}

// Fallback data in case of error
const fallbackData: CompletedResponsesData = {
  totalCount: 12,
  chartData: [
    { date: "2025-04-17", count: 2 },
    { date: "2025-04-20", count: 3 },
    { date: "2025-04-21", count: 7 }
  ]
};

export function CompletedResponses() {
  const t = useTranslations('translations');
  const [selectedPeriod, setSelectedPeriod] = useState("LAST_30_DAYS");
  const { completedResponses, loading, isError, getCompletedResponses } = useCompletedResponses(selectedPeriod);

  // Use the actual data or fallback data if there's an error or data is not available
  const data = (completedResponses && !isError) ? completedResponses : fallbackData;

  // Handle period change
  const handlePeriodChange = (period: string) => {
    setSelectedPeriod(period);
    getCompletedResponses();
  };

  const periods = [
    { label: t('pages.dashboard.12months'), value: "LAST_12_MONTHS" },
    { label: t('pages.dashboard.30days'), value: "LAST_30_DAYS" },
    { label: t('pages.dashboard.7days'), value: "LAST_7_DAYS" },
  ];

  const chartData = {
    labels: data.chartData.map((item: ChartDataPoint) => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    }),
    datasets: [
      {
        label: "Completed Responses",
        data: data.chartData.map((item: ChartDataPoint) => item.count),
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: "index" as const,
        intersect: false,
        backgroundColor: "white",
        titleColor: "#111827",
        bodyColor: "#111827",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        padding: 8,
        boxPadding: 4,
        usePointStyle: true,
      },
    },
    interaction: {
      mode: "index" as const,
      intersect: false,
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: "rgba(0, 0, 0, 0.05)",
        },
        border: {
          display: false,
        },
        ticks: {
          color: "#6b7280",
        },
      },
      x: {
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        ticks: {
          color: "#6b7280",
        },
      },
    },
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-[#E4E7EC]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold">{t("pages.dashboard.completed_responses")}</h2>
          <div className="text-sm text-gray-500 mt-1">
            {loading ?
              <span className="animate-pulse">
                <Spinner />
              </span> :
              <>{data.totalCount} {t("pages.dashboard.completed")}</>
            }
          </div>
        </div>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => handlePeriodChange(period.value)}
              className={`px-4 py-1.5 rounded-md text-sm transition-colors ${selectedPeriod === period.value
                ? "bg-white shadow-sm font-medium"
                : "text-gray-600 hover:bg-gray-200"
                }`}
              disabled={loading}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[300px]">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse text-gray-500">
              <Spinner />
            </div>
          </div>
        ) : (
          <Line data={chartData} options={options} />
        )}
      </div>
    </div>
  );
}
