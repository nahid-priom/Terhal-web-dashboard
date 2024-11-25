import type { ColumnDef } from '@tanstack/react-table';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import React, { useEffect, useRef, useState } from 'react';

import FloatingDatePicker from '@/components/common/floatingDatePicker';
import { Spinner } from '@/components/common/loading';

import { Button } from '../common/button';
import { Input } from '../common/input';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../common/pagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../common/table';
import { Search } from '../icons';

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

interface Meta {
  page: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

interface DataTableProps<TData, TValue> {
  SearchAction?: ({ search, fromDate, toDate }: { search: string; fromDate: Date | null;toDate: Date | null }) => void;
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading?: boolean;
  fetching?: boolean;
  meta?: Meta;
  onNextPage: () => void;
  onPreviousPage: () => void;
}

export default function BaseTable<TData, TValue>({
  columns,
  data,
  SearchAction,
  fetching,
  loading,
  meta = { page: 1, pageCount: 1, hasPreviousPage: false, hasNextPage: false },
  onNextPage,
  onPreviousPage,
}: Readonly<DataTableProps<TData, TValue>>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const lastSearchParams = useRef<{ search: string; fromDate: Date | null;toDate: Date | null }>({
    search: '',
    fromDate: null,
    toDate: null,
  });

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  useEffect(() => {
    const hasSearchTermChanged = debouncedSearchTerm !== lastSearchParams.current.search;
    const hasFromDateChanged = fromDate !== lastSearchParams.current.fromDate;
    const hasToDateChanged = toDate !== lastSearchParams.current.toDate;

    if (SearchAction && (hasSearchTermChanged || hasFromDateChanged || hasToDateChanged)) {
      SearchAction({ search: debouncedSearchTerm, fromDate, toDate });
      lastSearchParams.current = { search: debouncedSearchTerm, fromDate, toDate };
    }
  }, [debouncedSearchTerm, fromDate, toDate, SearchAction]);

  const handleFromDateChange = (name: string, date: Date) => {
    console.log(name, date);
    setFromDate(date);
  };
  const handleToDateChange = (name: string, date: Date) => {
    console.log(name, date);
    setToDate(date);
  };

  return (
    <div>
      <div className="flex w-full items-center justify-between">
        {SearchAction && (
          <form action="" className="mb-5 w-full min-w-[200px] lg:w-1/3">
            <Input
              name="search"
              placeholder="Search"
              Icon={Search}
              IconClassName="left-4  flex items-center justify-center h-full top-0 bottom-0"
              className="pl-10"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </form>
        )}

        <div className="flex gap-2">
          <div className="mb-5 w-full lg:w-1/2">
            <FloatingDatePicker
              name="fromDate"
              date={fromDate || undefined}
              setValue={handleFromDateChange}
            />
          </div>
          <div className="mb-5 w-full lg:w-1/2">
            <FloatingDatePicker
              name="toDate"
              date={toDate || undefined}
              setValue={handleToDateChange}
            />
          </div>
        </div>
      </div>

      {loading && <Spinner />}
      {!loading && data.length > 0 && (
        <div className="w-full overflow-hidden rounded-2xl border border-[#E4E7EC]">
          <Table className="w-full">
            {/* Table Header */}
            <TableHeader className="border-b border-[#E4E7EC] bg-[#F9FAFB]">
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <TableHead
                      key={header.id}
                      className="px-4 py-3 text-left text-sm font-medium text-gray-700"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            {/* Table Body */}
            <TableBody>
              {fetching && (
                <div className="pointer-events-none absolute inset-0 z-40 flex animate-pulse items-center justify-center bg-white/90"></div>
              )}

              {loading
                ? (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="py-4 text-center text-gray-500">
                        Loading...
                      </TableCell>
                    </TableRow>
                  )
                : table.getRowModel().rows?.length
                  ? (
                      table.getRowModel().rows.map((row, rowIndex) => (
                        <TableRow
                          key={row.id}
                          className={`${
                            rowIndex % 2 === 0 ? 'bg-[#F9FAFB]' : 'bg-white'
                          } border-b border-[#E4E7EC]`}
                        >
                          {row.getVisibleCells().map(cell => (
                            <TableCell key={cell.id} className="px-4 py-3 text-sm text-gray-600">
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    )
                  : (
                      <TableRow>
                        <TableCell colSpan={columns.length} className="h-24 text-center text-gray-500">
                          No data to display
                        </TableCell>
                      </TableRow>
                    )}
            </TableBody>
          </Table>
        </div>
      )}

      {!loading && data.length === 0 && (
        <div className="flex h-10 w-full items-center justify-center">
          <p className="text-gray-500">No offers found</p>
        </div>
      )}
      <Pagination className="mt-3 w-full">
        <PaginationContent className="w-full justify-between">
          <PaginationItem>
            <Button
              variant="outline"
              className="rounded-[12px]"
              onClick={onPreviousPage}
              disabled={!meta.hasPreviousPage}
            >
              <PaginationPrevious href="#" />
            </Button>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#">
              Page
              {' '}
              {meta.page}
              {' '}
              of
              {' '}
              {meta.pageCount}
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <Button
              variant="outline"
              className="rounded-[12px]"
              onClick={onNextPage}
              disabled={!meta.hasNextPage}
            >
              <PaginationNext href="#" />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
