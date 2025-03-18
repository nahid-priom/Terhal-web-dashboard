"use client";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import type { IOfferDetail } from "@/apis/offers";
import { Switch } from "@/components/common/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { useUpdateOffer } from "@/components/hooks/offers/useUpdateOffer";
import { useUpdateOfferFlag } from "@/components/hooks/offers/useUpdateOfferFlag";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { MoreVertical } from "lucide-react";

import { useOffers } from "./useOffers";

export default function useOfferColumns(locale: string) {
  const updateOffer = useUpdateOffer();
  const { setTrend, setNewly } = useUpdateOfferFlag();

  const offersQuery = useOffers({
    page: 1,
    take: 10,
  });

  const t = useTranslations("translations");

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "name",
          header: t("components.table.fields.offer_name"),
          enableSorting: false,
        },
        {
          accessorKey: "agencyName",
          header: t("components.table.fields.agency_name"),
          cell: ({ row }) => <p>{row.original.agency.username}</p>,
          enableSorting: false,
        },
        {
          accessorKey: "to",
          header: t("components.table.fields.destination"),
          cell: ({ row }) => (
            <p>
              {locale === "ar"
                ? row.original.to.labelAr
                : row.original.to.label}
            </p>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "startDate",
          header: t("components.table.fields.date"),
          cell: ({ row }) => (
            <div>
              {dateWithMonthFormatterLocale(
                row.original.startDate as unknown as Date,
                locale
              )}{" "}
              -
              {dateWithMonthFormatterLocale(
                row.original.endDate as unknown as Date,
                locale
              )}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "createdAt",
          header: t("components.table.fields.created_at"),
          cell: ({ row }) => (
            <div>
              {dateWithMonthFormatterLocale(
                (row.original.createdAt ?? new Date()) as unknown as Date,
                locale
              )}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "price",
          header: t("components.table.fields.price"),
          cell: ({ row }) => (
            <div>
              {row.original.price.adult}
              {t("common.buttons.kd")}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "status",
          header: t("components.table.fields.visibility"),
          cell: ({ row }) => (
            <Switch
              checked={row.original.status === "active"}
              onCheckedChange={async () => {
                try {
                  // Optimistically update the status in the UI
                  const newStatus =
                    row.original.status === "active" ? "deactive" : "active";

                  await updateOffer.mutateAsync({
                    id: row.original.id,
                    data: { status: newStatus },
                  });

                  offersQuery.refetch();
                } catch (error: any) {
                  console.error("Error updating offer status:", error);
                }
              }}
            />
          ),
          enableSorting: false,
        },
        {
          id: "actions",
          header: () => <div className="text-left"></div>,
          cell: ({ row }) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="h-5 w-5 cursor-pointer">
                  <MoreVertical />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-[8rem] rounded-md bg-white p-1 shadow-md">
                <DropdownMenuItem asChild>
                  <button
                    className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                    onClick={() => setTrend(row.original.id)}
                  >
                    {t("common.buttons.make_trend")}
                  </button>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <button
                    className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                    onClick={() => setNewly(row.original.id)}
                  >
                    {t("common.buttons.make_newly")}
                  </button>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href={`/${locale}/panel/offers/${row.original.id}`}
                    className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                  >
                    {t("common.buttons.details")}
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ),
          enableSorting: false,
        },
      ] as ColumnDef<IOfferDetail>[],
    [locale, updateOffer, offersQuery, t, setTrend, setNewly]
  );

  return columns;
}
