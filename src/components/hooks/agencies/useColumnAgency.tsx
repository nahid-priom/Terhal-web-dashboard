import { IAgencySchema } from "@/apis/users";
import { Switch } from "@/components/common/switch";
import { Eye } from "@/components/icons";
import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useMemo } from "react";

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
					cell: ({ row: { original } }) => <span>{original.offerCount}</span>,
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
					header: () => <div className='text-left'></div>,
					cell: ({ row }) => (
						<div>
							<Link href={`/ar/panel/agencies/${row.original.id}/edit`}>
								<Eye />
							</Link>
						</div>
					),
				},
			] as ColumnDef<IAgencySchema>[],
		[]
	);

	return columns;
}
