"use client";

import React from "react";

interface DetailCardProps {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export default function DetailCard({ title, icon, children, className = "" }: DetailCardProps) {
  return (
    <div
      className={`rounded-xl border border-[#E4E7EC] bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${className}`}
      dir="auto"
    >
      <div className="mb-4 flex items-center gap-2 border-b border-[#F2F4F7] pb-3">
        {icon && (
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F4F5] text-[#497D83]">
            {icon}
          </span>
        )}
        <h3 className="text-base font-semibold text-[#1A1A1E]">{title}</h3>
      </div>
      <div className="text-[#344054]">{children}</div>
    </div>
  );
}
