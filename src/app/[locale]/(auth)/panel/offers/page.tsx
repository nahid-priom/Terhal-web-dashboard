"use client";

import { Button } from "@/components/common/button";
import { Plus } from "@/components/icons";
import OffersTable from "@/components/offers/OffersTable";
import Link from "next/link";
import React from "react";

export default function OffersListPage({
	params: { locale },
}: {
	params: { locale: string };
}) {
	const role = localStorage.getItem("role");
	return (
		<div>
			<div className='bg-[#F9FAFB] w-full px-3 h-[62px] flex justify-between items-center'>
				<div className=''>
					<p className='text-[20px] font-medium'>All offers</p>
				</div>
				{role == "agency" && (
					<Button className='cursor-pointer bg-7cb-500 text-white rounded-[12px]'>
						<Link
							href={`/${locale}/panel/offers/new`}
							className='flex justify-between items-center gap-1'
						>
							<p className=''>Create offer</p>
							<div className='flex flex-col justify-center items-center [&>svg]:pt-1 [&>svg]:pl-2'>
								<Plus />
							</div>
						</Link>
					</Button>
				)}
			</div>
			<div className='w-full'>
				<OffersTable locale={locale} />
			</div>
		</div>
	);
}
