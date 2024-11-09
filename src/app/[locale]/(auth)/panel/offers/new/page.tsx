"use client";

import { Back } from "@/components/icons";
import CreateOfferForm from "@/components/offers/CreateOffersFrom";
import Link from "next/link";
import React from "react";

export default function NewOfferPage({
	params: { locale },
}: {
	params: { locale: string };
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
					<p className='text-[20px] font-medium'>Add Offers</p>
				</div>
			</div>
			<div className='w-full'>
				<CreateOfferForm />
			</div>
		</div>
	);
}
