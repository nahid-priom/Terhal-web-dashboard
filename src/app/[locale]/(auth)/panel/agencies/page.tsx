import { Button } from "@/components/common/button";
import { Plus } from "@/components/icons";
import Link from "next/link";
import React from "react";
import AgenciesTable from "@/components/agencies/AgenciesTable";

export default function AgenciesListPage() {
	return (
		<div>
			<div className='bg-[#F9FAFB] w-full px-3 h-[62px] flex justify-between items-center'>
				<div className=''>
					<p className='text-[20px] font-medium'>Agencies</p>
				</div>
				<Button className='cursor-pointer bg-7cb-500 text-white rounded-[12px]'>
					<Link
						href={"/ar/panel/agencies/new"}
						className='flex justify-between items-center gap-1'
					>
						<p className=''>Create</p>
						<div className='flex flex-col justify-center items-center [&>svg]:pt-1 [&>svg]:pl-2'>
							<Plus />
						</div>
					</Link>
				</Button>
			</div>
			<div className='w-full'>
				<AgenciesTable />
			</div>
		</div>
	);
}
