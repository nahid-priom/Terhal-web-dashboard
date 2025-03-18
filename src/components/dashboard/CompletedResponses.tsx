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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const periods = [
  { label: "12 months", value: "12months" },
  { label: "30 days", value: "30days" },
  { label: "7 days", value: "7days" },
];

export function CompletedResponses() {
  const [selectedPeriod, setSelectedPeriod] = useState("30days");

  const data = {
    labels: [
      "3 Jul",
      "7 Jul",
      "11 Jul",
      "15 Jul",
      "19 Jul",
      "23 Jul",
      "27 Jul",
      "31 Jul",
    ],
    datasets: [
      {
        label: "Total Views",
        data: [500, 550, 600, 750, 800, 750, 850, 900],
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.1)",
        tension: 0.4,
        fill: true,
      },
      {
        label: "Completed",
        data: [400, 450, 480, 520, 550, 580, 600, 620],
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
          <h2 className="text-xl font-semibold">Completed Responses</h2>
          <div className="text-sm text-gray-500 mt-1">200 completed</div>
        </div>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          {periods.map((period) => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
                selectedPeriod === period.value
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
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
