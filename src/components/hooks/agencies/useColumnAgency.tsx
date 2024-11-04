"use client";

import { Switch } from "@/components/common/switch";
import { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { UserListDataSchema } from "./useAgency";

export default function useAgencyColumns() {
	const columns = useMemo(
		() =>
			[
				{
					accessorKey: "agencyName",
					header: "Agency name",
				},
				{
					accessorKey: "username",
					header: "Agency username",
				},
				{
					accessorKey: "numberOfOffers",
					header: " Number of offers",
					cell: ({ row }) => <p className='ml-4'>{row.original.offerCount}</p>,
				},
				{
					accessorKey: "status",
					header: "Visibilty",
					cell: ({ row }) => (
						<Switch checked={row.original.status == "active"} />
					),
				},

				{
					id: "actions",
					// header: () => <div className='text-left'>Actions</div>,
				},
			] as ColumnDef<UserListDataSchema>[],
		[]
	);

	return columns;
}
