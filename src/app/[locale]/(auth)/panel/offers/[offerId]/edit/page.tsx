"use client";

import { useOffers } from "@/components/hooks/offers/useOffers";
import { Back } from "@/components/icons";
import EditOfferForm from "@/components/offers/EditOfferForm";
import Link from "next/link";
import React, { useEffect } from "react";

export default function EditOfferPage({
	params: { locale, offerId },
}: {
	params: { locale: string; offerId: string };
}) {
	const { getOfferById, offer } = useOffers();

	useEffect(() => {
		getOfferById(offerId);
	}, []);
	return (
		<div>
			<div className='bg-[#F9FAFB] w-full px-3 h-[62px] flex justify-between items-center'>
				<div className='cursor-pointer'>
					<Link href={`/${locale}/panel/offers`} className=''>
						<Back />
					</Link>
				</div>
				<div className=''>
					<p className='text-[20px] font-medium'>Edit Offers</p>
				</div>
			</div>
			<div className='w-full'>{offer && <EditOfferForm offer={offer} />}</div>
		</div>
	);
}
