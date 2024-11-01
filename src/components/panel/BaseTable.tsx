import React from "react";
import { Input } from "../common/input";
import { Search } from "../icons";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../common/table";
import {
	Pagination,
	PaginationContent,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious,
} from "../common/pagination";
import { Button } from "../common/button";
import {
	ColumnDef,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from "@tanstack/react-table";

interface DataTableProps<TData, TValue> {
	SearchAction?: ({ search }: { search: string }) => void;
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	loading?: boolean;
	fetching?: boolean;
}

export default function BaseTable<TData, TValue>({
	columns,
	data,
	SearchAction,
	fetching,
	loading,
}: Readonly<DataTableProps<TData, TValue>>) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
	});

	return (
		<div>
			{SearchAction && (
				<form
					action=''
					className='lg:w-1/3 w-full min-w-[200px] mb-5'
					// onSubmit={SearchAction}
				>
					<Input
						name='search'
						placeholder='Search'
						Icon={Search}
						IconClassName='left-4 top-1/4'
						className='pl-10'
					/>
					<input type='submit' className='hidden' hidden />
				</form>
			)}
			<>
				<Table className='rounded-2xl overflow-hidden'>
					{/* <TableCaption>A list of your recent invoices.</TableCaption> */}
					<TableHeader className='bg-[#F9FAFB] h-11 py-0 rounded-2xl overflow-hidden border-none border-b-0'>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow
								className='bg-[#F9FAFB] h-11 py-0 [&>th]:h-5 rounded-2xl overflow-hidden'
								key={headerGroup.id}
							>
								{headerGroup.headers.map((header) => {
									return (
										<TableHead key={header.id}>
											{header.isPlaceholder
												? null
												: flexRender(
														header.column.columnDef.header,
														header.getContext()
													)}
										</TableHead>
									);
								})}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{fetching && (
							<div className='absolute inset-0 bg-white/90 z-40 animate-pulse flex items-center justify-center pointer-events-none'></div>
						)}

						{loading ? (
							<TableRow>
								<TableCell colSpan={columns.length}>
									<div className='w-full flex justify-center py-3'></div>
								</TableCell>
							</TableRow>
						) : table.getRowModel().rows?.length ? (
							table.getRowModel().rows.map((row, i) => (
								<TableRow
									className={`${i % 2 !== 0 ? "bg-[#F9FAFB]" : "bg-[#ffffff]"} [&>td]:border-b-0 border-b-0`}
									key={row.id}
									data-state={row.getIsSelected() && "selected"}
								>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id}>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext()
											)}
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className='h-24 text-center'
								>
									There no data to display
								</TableCell>
							</TableRow>
						)}
					</TableBody>
					{/* <TableFooter>
						<TableRow>
							<TableCell colSpan={3}>Total</TableCell>
							<TableCell className='text-right'>$2,500.00</TableCell>
						</TableRow>
					</TableFooter> */}
				</Table>

				<Pagination className='w-full mt-3'>
					<PaginationContent className='w-full justify-between'>
						<PaginationItem>
							<Button variant='outline' className='rounded-[12px]'>
								<PaginationPrevious href='#' />
							</Button>
						</PaginationItem>
						<PaginationItem>
							<PaginationLink href='#'>Page 1 of 10</PaginationLink>
						</PaginationItem>
						{/* <PaginationItem>
							<PaginationEllipsis />
						</PaginationItem> */}
						<PaginationItem>
							<Button variant='outline' className='rounded-[12px]'>
								<PaginationNext href='#' />
							</Button>
						</PaginationItem>
					</PaginationContent>
				</Pagination>
			</>
		</div>
	);
}
