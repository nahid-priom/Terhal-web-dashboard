"use client";

import React, { useState, useEffect } from "react";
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

export function CompletedResponses() {
  const t = useTranslations('translations');
  const [selectedPeriod, setSelectedPeriod] = useState("30days");
  const [data, setData] = useState<CompletedResponsesData>({
    totalCount: 0,
    chartData: [],
  });

  const periods = [
    { label: t('pages.dashboard.12months'), value: "12months" },
    { label: t('pages.dashboard.30days'), value: "30days" },
    { label: t('pages.dashboard.7days'), value: "7days" },
  ];

  // Example data - replace this with your actual data fetching logic
  const mockData: CompletedResponsesData = {
    totalCount: 42,
    chartData: [
      { date: "2024-03-30", count: 5 },
      { date: "2024-03-29", count: 3 },
      { date: "2024-03-28", count: 7 },
      { date: "2024-03-27", count: 4 },
      { date: "2024-03-26", count: 6 },
      { date: "2024-03-25", count: 8 },
      { date: "2024-03-24", count: 9 },
      { date: "2024-05-24", count: 19 },

    ],
  };

  useEffect(() => {
    // Here you would typically fetch data based on selectedPeriod
    setData(mockData);
  }, [selectedPeriod]);

  const chartData = {
    labels: data.chartData.map(item => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    }),
    datasets: [
      {
        label: "Completed Responses",
        data: data.chartData.map(item => item.count),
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
          <div className="text-sm text-gray-500 mt-1">{data.totalCount} {t("pages.dashboard.completed")}</div>
        </div>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              className={`px-4 py-1.5 rounded-md text-sm transition-colors ${selectedPeriod === period.value
                ? "bg-white shadow-sm font-medium"
                : "text-gray-600 hover:bg-gray-200"
                }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[300px]">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}
