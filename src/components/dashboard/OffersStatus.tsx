import React from "react";
import { PieChart, Pie, Cell } from "recharts";
import { useOfferByStatus } from "@/components/hooks/statistics/useOfferByStatus";
import { useTranslations } from "next-intl";

const COLORS = ["#5E9EA6", "#9DC4C8"];

export const OffersStatus = () => {
  const { data: offerByStatus } = useOfferByStatus();
  const t = useTranslations('translations');
  // Transform the object into an array format for the pie chart
  const chartData = offerByStatus ? [
    { name: t('pages.dashboard.active'), value: offerByStatus.active },
    { name: t('pages.dashboard.deactive'), value: offerByStatus.deactive }
  ] : [];

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm h-full border border-[#E4E7EC] flex flex-col items-center">
      <div className="flex w-full justify-start">
        <h2 className="text-xl font-semibold mb-2">{t("pages.dashboard.offers_status")}</h2>
      </div>

      <div
        style={{
          width: 160,
          height: 160,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <PieChart width={160} height={160}>
          <Pie
            data={chartData}
            cx={80}
            cy={80}
            outerRadius={60}
            startAngle={90}
            endAngle={450}
            dataKey="value"
          >
            {chartData.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index]} />
            ))}
          </Pie>
        </PieChart>
      </div>
      <div className="flex gap-4 mt-4">
        {chartData.map((entry, index) => (
          <div
            key={`legend-${index}`}
            className="flex items-center cursor-pointer hover:opacity-80"
          >
            <div
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: COLORS[index] }}
            />
            <span className="text-sm text-gray-600 capitalize">
              {entry.name.toLowerCase()}: <span className="font-semibold">{entry.value}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
