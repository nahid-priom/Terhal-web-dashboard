"use client";
import { Switch } from "@/components/common/switch";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { OfferSchema, useOffers } from "./useOffers";
import { dateFormatter } from "@/utils/date";
import Link from "next/link";
import { Eye } from "@/components/icons";

export default function useOfferColumns(locale: string) {
	const { updateOffer, getOffers } = useOffers();
	const role = localStorage.getItem("role");
	const columns = useMemo(
		() =>
			[
				{
					accessorKey: "name",
					header: "Offer name",
				},
				{
					accessorKey: "agencyName",
					header: "Agency Name",
					cell: ({ row }) => <p>{row.original.agency.username}</p>,
				},
				{
					accessorKey: "to",
					header: "Location",
				},
				{
					accessorKey: "startDate",
					header: " Date",
					cell: ({ row }) => (
						<div className=''>
							{dateFormatter(row.original.startDate as unknown as Date)}-
							{dateFormatter(row.original.endDate as unknown as Date)}
						</div>
					),
				},
				{
					accessorKey: "createdAt",
					header: " Created At",
					cell: ({ row }) => (
						<div className=''>
							{dateFormatter((row.original.createdAt ?? new Date()) as Date)}
						</div>
					),
				},
				{
					accessorKey: "price",
					header: "Price",
					cell: ({ row }) => <div>{row.original.price.adult}$</div>,
				},
				{
					accessorKey: "status",
					header: "Visibility",
					cell: ({ row }) =>
						role == "agency" && (
							<Switch
								checked={row.original.status == "active"}
								onCheckedChange={async () => {
									await updateOffer(row.original.id, {
										status:
											row.original.status == "active" ? "deactive" : "active",
									});
									await getOffers({});
								}}
							/>
						),
				},
				{
					id: "actions",
					header: () => <div className='text-left'></div>,
					cell: ({ row }) => (
						<div>
							<Link href={`/${locale}/panel/offers/${row.original.id}`}>
								<Eye />
							</Link>
						</div>
					),
				},
			] as ColumnDef<OfferSchema>[],
		[]
	);

	return columns;
}
