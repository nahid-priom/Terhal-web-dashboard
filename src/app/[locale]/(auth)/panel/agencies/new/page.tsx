import { Back } from "@/components/icons";
import Link from "next/link";
import React from "react";
import CreateAgenciesForm from "@/components/agencies/CreateAgenciesForm";

export default function NewOfferPage() {
	return (
		<div>
			<div className='bg-[#F9FAFB] w-full px-3 h-[62px] flex justify-between items-center'>
				<div className='cursor-pointer'>
					<Link href={"/ar/panel/agencies"} className=''>
						<Back />
					</Link>
				</div>
				<div className=''>
					<p className='text-[20px] font-medium'>Add agencies</p>
				</div>
			</div>
			<div className='w-full'>
				<CreateAgenciesForm />
			</div>
		</div>
	);
}
