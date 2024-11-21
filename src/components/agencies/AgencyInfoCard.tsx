import React from 'react';

interface IAgencyInfoCardProps {
  title: string;
  message: string;
}

export default function AgencyInfoCard({
  title,
  message,
}: Readonly<IAgencyInfoCardProps>) {
  return (
    <div className="min-w-[300px] rounded-[10px] border border-solid border-[#D0D5DD] p-3">
      <p className="mb-2 text-[14px] font-[400] text-[#51525C]">{title}</p>
      <p className="text-[16px] font-medium text-[#667085]">{message}</p>
    </div>
  );
}
