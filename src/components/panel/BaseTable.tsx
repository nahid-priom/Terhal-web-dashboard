import type { ColumnDef } from '@tanstack/react-table';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState } from 'react';

import { Spinner } from '@/components/common/loading';
import RangeDatePicker from '@/components/common/RangeDatePicker';
import { useDebounce } from '@/components/hooks/common/use-debounce';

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

interface Meta {
  page: number;
  take?: number;
  itemCount?: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

interface DataTableProps<TData, TValue> {
  SearchAction?: ({
    search,
    fromDate,
    toDate,
  }: {
    search: string;
    fromDate: Date | undefined;
    toDate: Date | undefined;
  }) => void;
  columns: ColumnDef<TData, TValue>[];
  dateFilter: boolean;
  data: TData[];
  locale: any;
  loading?: boolean;
  fetching?: boolean;
  meta?: Meta;
  onNextPage: () => void;
  onPreviousPage: () => void;
  FiltersComponent?: React.ReactNode; // New prop for custom filters
}

export default function BaseTable<TData, TValue>({
  columns,
  dateFilter,
  data,
  locale,
  SearchAction,
  fetching,
  loading,
  /**
   * We give a default for `meta` that matches the expanded interface
   * so it doesn't cause TS errors if it's undefined.
   */
  meta = {
    page: 1,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  },
  onNextPage,
  onPreviousPage,
  FiltersComponent,
}: Readonly<DataTableProps<TData, TValue>>) {
  const [searchTerm, setSearchTerm] = useState('');

  const [dateRange, setDateRange] = useState<{
    startDate: Date | undefined;
    endDate: Date | undefined;
  }>({
    startDate: undefined,
    endDate: undefined,
  });

  const [isDateRangeSet, setIsDateRangeSet] = useState(false);

  const handleDateRangeChange = (
    name: any,
    range: { startDate: Date | undefined; endDate: Date | undefined },
  ) => {
    console.log(name);
    setDateRange(range);
    setIsDateRangeSet(true);
  };

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const lastSearchParams = useRef<{
    search: string;
    fromDate: Date | any;
    toDate: Date | any;
  }>({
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
    const hasSearchTermChanged
        = debouncedSearchTerm !== lastSearchParams.current.search;
    const hasDateRangeChanged
        = (dateRange.startDate?.getTime() || null)
        !== (lastSearchParams.current.fromDate?.getTime() || null)
        || (dateRange.endDate?.getTime() || null)
        !== (lastSearchParams.current.toDate?.getTime() || null);

    if (SearchAction && (hasSearchTermChanged || hasDateRangeChanged)) {
      SearchAction({
        search: debouncedSearchTerm,
        fromDate: dateRange.startDate,
        toDate: dateRange.endDate,
      });
      lastSearchParams.current = {
        search: debouncedSearchTerm,
        fromDate: dateRange.startDate,
        toDate: dateRange.endDate,
      };
    }
  }, [debouncedSearchTerm, dateRange, SearchAction]);

  const t = useTranslations('translations');

  const clearDateFilter = () => {
    setDateRange({ startDate: undefined, endDate: undefined });
    setIsDateRangeSet(false);

    if (SearchAction) {
      SearchAction({
        search: debouncedSearchTerm,
        fromDate: undefined,
        toDate: undefined,
      });
    }
  };

  return (
    <div>
      <div className="mb-5 flex w-full flex-col items-center justify-between gap-2 lg:flex-row">
        <div className="flex w-full items-center justify-between">
          {SearchAction && (
            <form action="" className="w-full min-w-[200px] lg:w-1/3">
              <Input
                name="search"
                placeholder={t('common.buttons.search')}
                Icon={Search}
                IconClassName="ltr:left-4 rtl:right-4   flex items-center justify-center h-full top-0 bottom-0"
                className="ltr:pl-10 rtl:pr-10"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </form>
          )}

          {FiltersComponent && (
            <div className="mt-3">
              {FiltersComponent}
            </div>
          )}

          {dateFilter && (
            <div className="flex w-full justify-end gap-3 lg:w-1/3">
              {isDateRangeSet && (
                <Button
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                  onClick={clearDateFilter}
                >
                  Clear Date Range
                </Button>
              )}
              <RangeDatePicker
                locale={locale}
                name="dateRange"
                range={dateRange}
                setValue={handleDateRangeChange}
                isDateRangeSet={isDateRangeSet}
              />

            </div>
          )}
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
                      className="px-4 py-3 text-left text-sm font-medium text-gray-700 rtl:text-right"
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
                      <TableCell
                        colSpan={columns.length}
                        className="py-4 text-center text-gray-500"
                      >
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
                            <TableCell
                              key={cell.id}
                              className="px-4 py-3 text-sm text-gray-600"
                            >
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
                          className="h-24 text-center text-gray-500"
                        >
                          {t('components.table.emptyMessage')}
                        </TableCell>
                      </TableRow>
                    )}
            </TableBody>
          </Table>
        </div>
      )}

      {!loading && data.length === 0 && (
        <div className="flex h-10 w-full items-center justify-center">
          <p className="text-gray-500">{t('components.table.emptyMessage')}</p>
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
              {t('common.pagination.page')}
              {' '}
              {meta.page}
              {' '}
              {t('common.pagination.of')}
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
