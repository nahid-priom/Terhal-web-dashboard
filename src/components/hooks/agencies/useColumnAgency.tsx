import { Switch } from "@/components/common/switch";
import { ColumnDef } from "@tanstack/react-table";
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
					header: () => <div className='text-left'>Actions</div>,
				},
			] as ColumnDef<any>[],
		[]
	);

	return columns;
}
