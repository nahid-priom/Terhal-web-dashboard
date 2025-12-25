import React from 'react';

interface IOfferInfoCardProps {
  title: string;
  message: any;
}

export default function RequestInfoCard({
  title,
  message,
}: Readonly<IOfferInfoCardProps>) {
  return (
    <div className="w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
      <div className="mb-2 text-sm font-normal text-[#51525C] capitalize">{title}</div>
      <div className="xl:text-base text-sm font-medium capitalize break-words text-[#667085]">{message}</div>
    </div>
  );
}
