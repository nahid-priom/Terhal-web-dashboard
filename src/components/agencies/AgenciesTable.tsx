"use client";
import React, { useEffect } from "react";
import BaseTable from "../panel/BaseTable";
import { useAgency } from "../hooks/agencies/useAgency";
import useAgencyColumns from "../hooks/agencies/useColumnAgency";

export default function AgenciesTable() {
	const { agencies, getAgencies } = useAgency();
	const column = useAgencyColumns();

	useEffect(() => {
		getAgencies({});
	}, []);

	return (
		<div className='py-[40px] px-[24px]'>
			<BaseTable columns={column} data={agencies} SearchAction={() => {}} />
		</div>
	);
}
