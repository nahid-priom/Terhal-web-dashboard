import type { ColumnDef, SortingState } from "@tanstack/react-table";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, File } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { Spinner } from "@/components/common/loading";
import RangeDatePicker from "@/components/common/RangeDatePicker";
import { useDebounce } from "@/components/hooks/common/use-debounce";

import { Button } from "../common/button";
import { Input } from "../common/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../common/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../common/table";
import { Search } from "../icons";
import Image from "next/image";
import { getUserRole } from "@/utils/Helpers";

interface Meta {
  page: number;
  take?: number;
  itemCount?: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

interface DataTableProps<TData, TValue> {
  pageName?: string;
  SearchAction?: (params: {
    search: string;
    fromDate: Date | null;
    toDate: Date | null;
    id: string;
    offerId: string;
  }) => void;
  columns: ColumnDef<TData, TValue>[];
  dateFilter: boolean;
  data: TData[];
  locale: any;
  sorting?: SortingState;
  onSortingChange?: (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => void;
  loading?: boolean;
  fetching?: boolean;
  meta?: Meta;
  onNextPage: () => void;
  onPreviousPage: () => void;
  FiltersComponent?: React.ReactNode;
  hideSearch?: boolean;
}

export default function BaseTable<TData, TValue>({
  columns,
  data,
  dateFilter,
  locale,
  sorting,
  onSortingChange,
  SearchAction,
  fetching,
  loading,
  pageName = "",
  meta = {
    page: 1,
    pageCount: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  },
  onNextPage,
  onPreviousPage,
  FiltersComponent,
  hideSearch = false,
}: Readonly<DataTableProps<TData, TValue>>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [id, setId] = useState("");
  const [offerId, setOfferId] = useState("");

  const [hasInitialData, setHasInitialData] = useState(false);
  const pathname = usePathname();

  const isDashboardRoute = pathname.includes("/dashboard");
  const [role, setRole] = useState<string | null>(null)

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
    range: { startDate: Date | undefined; endDate: Date | undefined }
  ) => {
    setDateRange(range);
    setIsDateRangeSet(true);
  };

  useEffect(() => {
    const currRole = getUserRole()
    if (currRole) {
      setRole(currRole)
    }

  }, [])

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const lastSearchParams = useRef<{
    search: string;
    fromDate: Date | any;
    toDate: Date | any;
    id: string;
    offerId: string
  }>({
    search: "",
    fromDate: null,
    toDate: null,
    id: "",
    offerId: ''
  });
  const sortedData = React.useMemo(() => {
    if (!sorting || sorting.length === 0) return data;

    const sort = sorting[0];
    if (sort?.id !== "createdAt") return data;

    return [...data].sort((a, b) => {
      const aDate = new Date((a as any).createdAt).getTime();
      const bDate = new Date((b as any).createdAt).getTime();
      return sort?.desc ? bDate - aDate : aDate - bDate;
    });
  }, [data, sorting]);


  const handleSortingChange = (
    updaterOrValue: SortingState | ((old: SortingState) => SortingState)
  ) => {
    if (!onSortingChange) return;

    const safeSorting = sorting ?? [];
    const newSorting: SortingState =
      typeof updaterOrValue === "function"
        ? updaterOrValue(safeSorting)
        : updaterOrValue;

    // Allow only 'createdAt' column to sort
    const sortByCreatedAt = newSorting.filter(s => s.id === "createdAt");

    onSortingChange(sortByCreatedAt);
  };


  const table = useReactTable({
    data: sortedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting: sorting ?? [],
    },
    onSortingChange: handleSortingChange,
    manualSorting: true,
  });

  useEffect(() => {
    const hasSearchTermChanged = debouncedSearchTerm !== lastSearchParams.current.search;
    const hasDateRangeChanged =
      (dateRange.startDate?.getTime() || null) !==
      (lastSearchParams.current.fromDate?.getTime() || null) ||
      (dateRange.endDate?.getTime() || null) !==
      (lastSearchParams.current.toDate?.getTime() || null);
    const hasIdChanged = id !== lastSearchParams.current.id;
    const hasOfferIdChanged = offerId !== lastSearchParams.current.offerId;

    if (
      SearchAction &&
      (hasSearchTermChanged || hasDateRangeChanged || hasIdChanged || hasOfferIdChanged)
    ) {
      SearchAction({
        search: id ? "" : debouncedSearchTerm,
        fromDate: dateRange.startDate ?? null,
        toDate: dateRange.endDate ?? null,
        id,
        offerId,
      });

      lastSearchParams.current = {
        search: id ? "" : debouncedSearchTerm,
        fromDate: dateRange.startDate ?? null,
        toDate: dateRange.endDate ?? null,
        id,
        offerId,
      };
    }
  }, [debouncedSearchTerm, dateRange, id, offerId, SearchAction]);

  useEffect(() => {
    if (data.length > 0 && !hasInitialData) {
      setHasInitialData(true);
    }
  }, [data]);

  const t = useTranslations("translations");

  const clearDateFilter = () => {
    setDateRange({ startDate: undefined, endDate: undefined });
    setIsDateRangeSet(false);
    if (SearchAction) {
      SearchAction({
        search: debouncedSearchTerm,
        fromDate: null,
        toDate: null,
        id, offerId
      });
    }
  };




  return (
    <div>
      <div className="mb-5 flex w-full flex-col items-center justify-between gap-2 lg:flex-row">
        <div className={`flex w-full flex-wrap gap-4 md:flex-nowrap items-center  ${SearchAction && hasInitialData && !hideSearch && pageName !== 'agencyProfile' ? 'lg:justify-between' : 'justify-end'}`}>
          {SearchAction && hasInitialData && !hideSearch && pageName !== 'agencyProfile' && pageName !== 'offers_table' && (
            <div className="flex w-full gap-2 lg:w-1/3">
              <Input
                name="search"
                placeholder={t("common.buttons.search_with_name_id")}
                Icon={Search}
                IconClassName="ltr:left-4 rtl:right-4 flex items-center justify-center h-full top-0 bottom-0"
                className="ltr:pl-10 rtl:pr-10"
                value={searchTerm ?? id}
                onChange={(e) => {
                  const value = e.target.value.trim();
                  const mongoIdRegex = /^[0-9a-fA-F]{24}$/;

                  // Always update visible text
                  setSearchTerm(value);

                  if (mongoIdRegex.test(value)) {
                    // Automatically detect and set as ID
                    setId(value);
                  } else {
                    setId(""); // clear ID if it’s not a MongoID
                  }
                }}

              />

            </div>
          )}
          {pageName === 'offers_table' && (<div className="flex justify-start items-center gap-2 w-full">
            <Input
              value={offerId}
              containerClassName="w-[20%]"
              onChange={(e) => setOfferId(e.target.value)}
              placeholder={t("common.buttons.search_with_id")}
            />
            <Input
              name="search"
              placeholder={role == 'admin' ? t("common.buttons.search_with_name_agency") : t("common.buttons.search_with_offer_name")}
              Icon={Search}
              IconClassName="ltr:left-4 rtl:right-4 flex items-center justify-center h-full top-0 bottom-0"
              className="ltr:pl-10 rtl:pr-10"
              containerClassName='w-2/3'
              value={searchTerm ?? id}
              onChange={(e) => {
                const value = e.target.value.trim();
                const mongoIdRegex = /^[0-9a-fA-F]{24}$/;

                // Always update visible text
                setSearchTerm(value);

                if (mongoIdRegex.test(value)) {
                  // Automatically detect and set as ID
                  setId(value);
                } else {
                  setId(""); // clear ID if it’s not a MongoID
                }
              }}

            />
          </div>)
          }
          {FiltersComponent && <div className="mt-3">{FiltersComponent}</div>}

          {dateFilter && hasInitialData && (
            <div
              className={
                isDashboardRoute
                  ? "flex w-full justify-end gap-3 lg:w-2/3 items-center"
                  : "flex w-full justify-end gap-3 lg:w-1/3 items-center"
              }
            >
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

      {!loading && data.length === 0 && (
        <div className="flex  w-full flex-col items-center justify-center">
          <p className="text-gray-500 text-2xl">{t("components.table.emptyMessage")}</p>
          <Image src={'/images/no-data.svg'} alt="no-data" className="fill-[#6ad3d4] text-primary-300" width={400} height={400} />
        </div>
      )}
      {!loading && data.length > 0 && (
        <div className="w-full overflow-x-auto rounded-2xl border border-[#E4E7EC]">
          <Table className="w-full">
            <TableHeader className="border-b border-[#E4E7EC] bg-[#F9FAFB]">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className="cursor-pointer select-none px-2 xl:px-4 py-1 text-left text-xs xl:text-sm font-medium text-gray-700 rtl:text-right"
                      onClick={() =>
                        header.column.toggleSorting(
                          header.column.getIsSorted() === "asc"
                        )
                      }
                    >
                      <div className="flex items-center gap-2">
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}

                        {header.column.getCanSort() &&
                          (header.column.getIsSorted() === "asc" ? (
                            <ArrowUp size={16} />
                          ) : header.column.getIsSorted() === "desc" ? (
                            <ArrowDown size={16} />
                          ) : (
                            <ArrowUpDown size={16} className="text-gray-400" />
                          ))}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {fetching && (
                <div className="pointer-events-none absolute inset-0 z-40 flex animate-pulse items-center justify-center bg-white/90" />
              )}

              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row, rowIndex) => (
                  <TableRow
                    key={row.id}
                    className={`${rowIndex % 2 === 0 ? "bg-[#F9FAFB]" : "bg-white"
                      } border-b border-[#E4E7EC]`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className="xl:px-4 xl:py-3 px-2 py-1 text-xs xl:text-sm text-gray-600"
                      >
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
                    className="h-24 text-center text-gray-500"
                  >
                    {t("components.table.emptyMessage")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {data.length > 0 && (
        <Pagination className="mt-3 w-full">
          <PaginationContent className="w-full justify-between">
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                className="rounded-[12px]"
                onClick={onPreviousPage}
                disabled={!meta.hasPreviousPage}
              >
                <PaginationPrevious />
              </Button>
            </PaginationItem>

            <PaginationItem>
              <span className="px-2">
                {t("common.pagination.page")} {meta.page}{" "}
                {t("common.pagination.of")} {meta.pageCount}
              </span>
            </PaginationItem>

            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                className="rounded-[12px]"
                onClick={onNextPage}
                disabled={!meta.hasNextPage}
              >
                <PaginationNext />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

    </div>
  );
}
