"use client";
import React, { useEffect } from "react";
import BaseTable from "../panel/BaseTable";
import useOfferColumns from "../hooks/offers/useColumnOffers";
import { useOffers } from "../hooks/offers/useOffers";

export default function OffersTable({ locale }: { locale: string }) {
	const { offers, getOffers } = useOffers();
	const column = useOfferColumns(locale);

	useEffect(() => {
		getOffers({});
	}, []);

	return (
		<div className='py-[40px] px-[24px]'>
			<BaseTable columns={column} data={offers} SearchAction={() => {}} />
		</div>
	);
}
