'use client';
import React, { useMemo, useState } from 'react';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { Switch } from '@/components/common/switch';
import BaseTable from '@/components/panel/BaseTable';
import { Eye } from '@/components/icons';
import { useAirlines, useUpdateAirline, useUpdateAirlineLogo } from '@/components/hooks/airlines/useAirlines';
import { useTranslations } from 'next-intl';
import { Dialog, DialogContent, DialogTrigger } from '@/components/common/dialog';

type AirlinesTableProps = { locale: string };

export default function AirlinesTable({ locale }: AirlinesTableProps) {
    const t = useTranslations("translations");
    const [pagination, setPagination] = useState({ page: 1, take: 10 });
    const [searchParams, setSearchParams] = useState({ searchTerm: '' });
    const [sorting, setSorting] = useState<SortingState>([]);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const apiSortBy = sorting?.[0]?.id;
    const apiSortOrder = sorting?.[0]?.desc ? 'DESC' : 'ASC';

    const { data: airlinesData, isLoading, refetch } = useAirlines({
        page: pagination.page,
        take: pagination.take,
        searchTerm: searchParams.searchTerm,
        sortBy: apiSortBy,
        order: apiSortOrder,
    });

    const { mutateAsync: updateAirline } = useUpdateAirline();
    const { mutateAsync: updateAirlineLogo } = useUpdateAirlineLogo();

    const columns = useMemo<ColumnDef<any>[]>(
        () => [
            {
                accessorKey: 'logo',
                header: t("pages.airlines.logo"),
                cell: ({ row }) => {
                    const airline = row.original;
                    const logoPath =
                        airline?.logo?.filePath ||
                        airline?.avatar?.filePath ||
                        airline?.logo ||
                        airline?.avatar ||
                        '/images/no-image-placeholder.jpg';

                    return (
                        <div className="flex items-center gap-3">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <button
                                        type="button"
                                        className="relative size-10 overflow-hidden rounded-full border border-[#E7E7E7] bg-white transition hover:scale-[1.03]"
                                        aria-label="Zoom logo"
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={logoPath}
                                            alt={airline?.name || 'Airline Logo'}
                                            className="size-full object-contain"
                                            onError={(e) => {
                                                e.currentTarget.src = '/images/no-image-placeholder.jpg';
                                            }}
                                        />
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="bg-white max-w-[90vw] md:max-w-[700px]">
                                    <div className="relative w-full">
                                        <div className="relative mx-auto aspect-square w-full max-w-[520px] overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={logoPath}
                                                alt={airline?.name || 'Airline Logo'}
                                                className="size-full object-contain"
                                                onError={(e) => {
                                                    e.currentTarget.src = '/images/no-image-placeholder.jpg';
                                                }}
                                            />
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    );
                },
                enableSorting: false,
            },
            {
                accessorKey: 'name',
                header: t("pages.airlines.name"),
                cell: ({ row }) => {
                    const airline = row.original;
                    return (
                        <div className="flex items-center gap-2">
                            <span className="font-medium">{locale === 'ar' ? airline?.nameAr : airline?.name}</span>
                            {(airline?.iataCode || airline?.icaoCode) && (
                                <span className="text-xs text-gray-400">
                                    ({[airline?.iataCode, airline?.icaoCode].filter(Boolean).join(' / ')})
                                </span>
                            )}
                        </div>
                    );
                },
            },
            {
                accessorKey: 'isActive',
                header: t("pages.airlines.status"),
                cell: ({ row }) => {
                    const airline = row.original;
                    const id = airline.id as string;
                    return (
                        <div className="flex items-center gap-2">
                            <Switch
                                checked={Boolean(airline?.isActive)}
                                onCheckedChange={async (checked) => {
                                    setUpdatingId(id);
                                    try {
                                        await updateAirline({ id, data: { isActive: checked } });
                                        refetch()
                                    } finally {
                                        setUpdatingId(null);
                                    }
                                }}
                                disabled={updatingId === id}
                            />
                        </div>
                    );
                },
                enableSorting: false,
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => {
                    const airline = row.original;
                    const id = airline.id as string;
                    return (
                        <div className="flex items-center gap-2">
                            <a href={`/${locale}/panel/airlines/${id}`} className="inline-flex">
                                <Eye />
                            </a>
                        </div>
                    );
                },
                enableSorting: false,
            },
        ],
        [locale, updateAirline, updateAirlineLogo, updatingId]
    );

    const handleNextPage = () => {
        if (airlinesData?.meta?.hasNextPage) {
            setPagination((prev) => ({ ...prev, page: prev.page + 1 }));
        }
    };

    const handlePreviousPage = () => {
        if (airlinesData?.meta?.hasPreviousPage) {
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
            typeof updaterOrValue === 'function' ? updaterOrValue(prevSorting) : updaterOrValue
        );
        setPagination((prev) => ({ ...prev, page: 1 }));
    };

    return (
        <div className="px-6 py-9">
            <BaseTable
                columns={columns}
                dateFilter={false}
                data={airlinesData?.data ?? []}
                locale={locale}
                fetching={isLoading}
                loading={isLoading}
                meta={airlinesData?.meta}
                onNextPage={handleNextPage}
                onPreviousPage={handlePreviousPage}
                sorting={sorting}
                onSortingChange={handleSortingChange}
                SearchAction={handleSearch}
            />
        </div>
    );
}


