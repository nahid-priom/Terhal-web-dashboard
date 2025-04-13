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

export default function useDiscountColumns(locale: string) {
  const updateDiscount = useUpdateDiscount();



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
