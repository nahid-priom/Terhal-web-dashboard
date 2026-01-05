"use client";
import React, { useState } from "react";
import type { SortingState, ColumnDef } from "@tanstack/react-table";

import BaseTable from "../panel/BaseTable";
import type { ICity } from "@/apis/cities";
import { useCitiesList } from "../hooks/cities";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { Eye } from "../icons";

interface CitiesTableProps {
    locale: string;
}

export default function CitiesTable({ locale }: CitiesTableProps) {
    const [pagination, setPagination] = useState({ page: 1, take: 10 });
    const [searchParams, setSearchParams] = useState({ searchTerm: "" });
    const [sorting, setSorting] = useState<SortingState>([]);
    const t = useTranslations("translations");

    const apiSortBy = sorting?.[0]?.id;
    const apiSortOrder = sorting?.[0]?.desc ? "DESC" : "ASC";

    const { data: citiesData, isLoading } = useCitiesList({
        page: pagination.page,
        take: pagination.take,
        searchTerm: searchParams.searchTerm,
        sortBy: apiSortBy,
        order: apiSortOrder,
    });

    const columns: ColumnDef<ICity>[] = [
        { accessorKey: "label", header: t("components.table.fields.name_en") },
        { accessorKey: "labelAr", header: t("components.table.fields.name_ar") },
        { accessorKey: "code", header: t("components.table.fields.code") },
        { accessorKey: "country", header: t("components.table.fields.country"), enableSorting: false, cell: ({ row }) => row.original.country?.label },
        { accessorKey: "countryAr", header: t("components.table.fields.country"), enableSorting: false, cell: ({ row }) => row.original.country?.labelAr },
        {
            id: "actions",
            header: () => <div className="text-left" />,
            cell: ({ row }) => (
                <div className="flex items-center gap-3">
                    <Link href={`/${locale}/panel/cities/${row.original.id}`}>
                        <Eye />
                    </Link>
                </div>
            ),
            enableSorting: false,
        },
    ];

    const handleNextPage = () => {
        if (citiesData?.meta?.hasNextPage) {
            setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
        }
    };

    const handlePreviousPage = () => {
        if (citiesData?.meta?.hasPreviousPage) {
            setPagination((prev) => ({ ...prev, page: prev.page - 1 }));
        }
    };

    const handleSearch = ({ search }: { search: string }) => {
        setSearchParams((prev) => ({ ...prev, searchTerm: search }));
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    const handleSortingChange = (
        updaterOrValue: SortingState | ((old: SortingState) => SortingState)
    ) => {
        setSorting((prevSorting) =>
            typeof updaterOrValue === "function" ? updaterOrValue(prevSorting) : updaterOrValue
        );
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    return (
        <div className="px-6 py-9">
            <BaseTable
                columns={columns}
                dateFilter={false}
                data={citiesData?.data || []}
                sorting={sorting}
                onSortingChange={handleSortingChange}
                locale={locale}
                meta={
                    citiesData?.meta || {
                        page: 1,
                        take: 10,
                        itemCount: 0,
                        pageCount: 0,
                        hasPreviousPage: false,
                        hasNextPage: false,
                    }
                }
                loading={isLoading}
                onNextPage={handleNextPage}
                onPreviousPage={handlePreviousPage}
                SearchAction={({ search }) => handleSearch({ search })}
            />
        </div>
    );
}


