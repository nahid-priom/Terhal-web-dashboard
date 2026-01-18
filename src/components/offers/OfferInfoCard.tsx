import React from 'react';

interface IOfferInfoCardProps {
  title: string;
  message: any;
}

export default function OfferInfoCard({
  title,
  message,
}: Readonly<IOfferInfoCardProps>) {
  return (
    <div className="w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
      <p className="text-sm font-normal text-[#51525C]">{title}</p>
      <p className="text-base font-medium text-[#667085] capitalize break-words">{message}</p>
    </div>
  );
}
