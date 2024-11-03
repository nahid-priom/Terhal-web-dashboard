import { Back } from "@/components/icons";
import OfferDetails from "@/components/offers/OfferDetails";
import Link from "next/link";
import React from "react";

export default function OfferDetailsPage({
	params: { offerId, locale },
}: {
	params: { offerId: string; locale: string };
}) {
	return (
		<div>
			<div className='bg-[#F9FAFB] w-full px-3 h-[62px] flex justify-between items-center'>
				<div className='cursor-pointer'>
					<Link href={`/${locale}/panel/offers`} className=''>
						<Back />
					</Link>
				</div>
				<div className=''>
					<p className='text-[20px] font-medium'>Offer detail</p>
				</div>
			</div>
			<div className='w-full'>
				<OfferDetails offerId={offerId} locale={locale} />
			</div>
		</div>
	);
}
