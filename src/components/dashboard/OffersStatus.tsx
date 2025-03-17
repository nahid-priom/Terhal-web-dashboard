import React from "react";
import { PieChart, Pie, Cell } from "recharts";

const data = [
  { name: "New", value: 33.33 },
  { name: "Active", value: 33.33 },
  { name: "Closed", value: 33.34 },
];

const COLORS = ["#5E9EA6", "#9DC4C8", "#E4E7EC"];

export const OffersStatus = () => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm h-full border border-[#E4E7EC] flex flex-col items-center">
      <div className="flex w-full justify-start">
        <h2 className="text-xl font-semibold mb-2">Offers status</h2>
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
            data={data}
            cx={80}
            cy={80}
            outerRadius={60}
            startAngle={90}
            endAngle={450}
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index]} />
            ))}
          </Pie>
        </PieChart>
      </div>
      <div className="flex gap-4 mt-4">
        {data.map((entry, index) => (
          <div
            key={`legend-${index}`}
            className="flex items-center cursor-pointer hover:opacity-80"
          >
            <div
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: COLORS[index] }}
            />
            <span className="text-sm text-gray-600 capitalize">
              {entry.name.toLowerCase()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
