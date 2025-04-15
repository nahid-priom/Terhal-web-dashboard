"use client";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { MoreVertical } from "lucide-react";

import { useUpdateDiscount } from "./useUpdateDiscount";
import { IDiscountSchema } from "@/apis/discount";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";

export default function useDiscountColumns(locale: string) {
  const updateDiscount = useUpdateDiscount();



  const t = useTranslations("translations");

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "code",
          header: t("components.table.fields.code"),
          enableSorting: false,
        },
        {
          accessorKey: "type",
          header: t("components.table.fields.type"),
          enableSorting: false,
        },
        {
          accessorKey: "percentageValue",
          header: t("components.table.fields.percentage_value"),
          enableSorting: false,
          cell: ({ row }) => row.original.percentageValue ? `${row.original.percentageValue}%` : '-',
        },
        {
          accessorKey: "fixedAmount",
          header: t("components.table.fields.fixed_amount"),
          enableSorting: false,
          cell: ({ row }) => row.original.fixedAmount || '-',
        },
        {
          accessorKey: "minimumPurchaseAmount",
          header: t("components.table.fields.minimum_purchase"),
          enableSorting: false,
          cell: ({ row }) => row.original.minimumPurchaseAmount || '-',
        },
        {
          accessorKey: "maximumDiscountAmount",
          header: t("components.table.fields.maximum_discount"),
          enableSorting: false,
          cell: ({ row }) => row.original.maximumDiscountAmount || '-',
        },
        {
          accessorKey: "isActive",
          header: t("components.table.fields.status"),
          enableSorting: false,
          cell: ({ row }) => row.original.isActive ? t("common.buttons.active") : t("common.buttons.deactive"),
        },
        {
          accessorKey: "expiresAt",
          header: t("components.table.fields.expireDate"),
          enableSorting: false,
          cell: ({ row }) => row.original.expiresAt ? dateWithMonthFormatterLocale(new Date(row.original.expiresAt), locale) : '-',
        },
        {
          accessorKey: "usageCount",
          header: t("components.table.fields.usage_count"),
          enableSorting: false,
        },
        {
          accessorKey: "maxUsage",
          header: t("components.table.fields.max_usage"),
          enableSorting: false,
          cell: ({ row }) => row.original.maxUsage || t("common.message.unlimited"),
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
              <DropdownMenuContent className="min-w-[8rem] rounded-md bg-white z-30 p-1 shadow-md">

                <DropdownMenuItem asChild>
                  <Link
                    href={`/${locale}/panel/discounts/${row.original.id}`}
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
      ] as ColumnDef<IDiscountSchema>[],
    [
      locale,
      updateDiscount,
      t
    ]
  );

  return columns;
}
