import React from "react";

interface IOfferInfoCardProps {
	title: string;
	message: string;
}

export default function OfferInfoCard({
	title,
	message,
}: Readonly<IOfferInfoCardProps>) {
	return (
		<div className='border-[#D0D5DD] border-[1px] border-solid py-3 px-3 rounded-[10px] min-w-[300px]'>
			<p className='text-[14px] font-[400] text-[#51525C] mb-2'>{title}</p>
			<p className='text-[16px] font-medium text-[#667085]'>{message}</p>
		</div>
	);
}
