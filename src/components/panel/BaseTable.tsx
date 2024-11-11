import type { ColumnDef } from '@tanstack/react-table';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import React, { useEffect, useRef, useState } from 'react';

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

// Custom hook for debounce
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
  SearchAction?: ({ search }: { search: string }) => void;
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
  const debouncedSearchTerm = useDebounce(searchTerm, 300); // 300ms debounce delay
  const lastSearchTerm = useRef(''); // To store the last search term

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  useEffect(() => {
    // Only call SearchAction if debouncedSearchTerm changes and is different from the last search term
    if (SearchAction && debouncedSearchTerm !== lastSearchTerm.current) {
      SearchAction({ search: debouncedSearchTerm });
      lastSearchTerm.current = debouncedSearchTerm;
    }
  }, [debouncedSearchTerm, SearchAction]);

  return (
    <div>
      {SearchAction && (
        <form action="" className="mb-5 w-full min-w-[200px] lg:w-1/3">
          <Input
            name="search"
            placeholder="Search"
            Icon={Search}
            IconClassName="left-4 top-1/4"
            className="pl-10"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </form>
      )}

      <Table className="overflow-hidden rounded-2xl">
        <TableHeader className="h-11 overflow-hidden rounded-2xl border-b-0 border-none bg-[#F9FAFB] py-0">
          {table.getHeaderGroups().map(headerGroup => (
            <TableRow
              className="h-11 overflow-hidden rounded-2xl bg-[#F9FAFB] py-0 [&>th]:h-5"
              key={headerGroup.id}
            >
              {headerGroup.headers.map(header => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {fetching && (
            <div className="pointer-events-none absolute inset-0 z-40 flex animate-pulse items-center justify-center bg-white/90"></div>
          )}

          {loading
            ? (
                <TableRow>
                  <TableCell colSpan={columns.length}>
                    <div className="flex w-full justify-center py-3"></div>
                  </TableCell>
                </TableRow>
              )
            : table.getRowModel().rows?.length
              ? (
                  table.getRowModel().rows.map((row, i) => (
                    <TableRow
                      className={`${i % 2 !== 0 ? 'bg-[#F9FAFB]' : 'bg-[#ffffff]'} border-b-0 [&>td]:border-b-0`}
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                    >
                      {row.getVisibleCells().map(cell => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )
              : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      There is no data to display
                    </TableCell>
                  </TableRow>
                )}
        </TableBody>
      </Table>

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
