import React from "react";

interface MetricCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  icon,
  title,
  value,
}) => {
  return (
    <div className="group relative overflow-hidden border border-[#E4E7EC] rounded-xl bg-white p-6 shadow-sm transition-all duration-200 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 transition-colors duration-200 group-hover:bg-primary/20">
            {icon}
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-600">{title}</h3>
            <p className="text-3xl font-semibold tracking-tight text-gray-900">
              {value}
            </p>
          </div>
        </div>

        <div className="absolute right-0 top-0 h-full w-32 translate-x-16 transform bg-gradient-to-r from-white/20 to-primary/5 transition-transform duration-500 group-hover:translate-x-0"></div>
      </div>
    </div>
  );
};
