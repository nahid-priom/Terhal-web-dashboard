"use client";
import UpdateAgenciesForm from "@/components/agencies/EditAgencisForm";
import { useAgency } from "@/components/hooks/agencies/useAgency";
import { Back } from "@/components/icons";
import Link from "next/link";
import React, { useEffect } from "react";

export default function EditAgencyPage({
	params: { agencyId },
}: {
	params: { agencyId: string };
}) {
	const { getAgency, agency } = useAgency();

	useEffect(() => {
		getAgency(agencyId);
	}, []);

	return (
		<div>
			<div className='bg-[#F9FAFB] w-full px-3 h-[62px] flex justify-between items-center'>
				<div className='cursor-pointer'>
					<Link href={"/ar/panel/agencies"} className=''>
						<Back />
					</Link>
				</div>
				<div className=''>
					<p className='text-[20px] font-medium'>Edit agencies</p>
				</div>
			</div>
			<div className='w-full'>
				{agency && <UpdateAgenciesForm agency={agency} />}
			</div>
		</div>
	);
}
