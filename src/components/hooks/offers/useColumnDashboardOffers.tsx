"use client";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState, useEffect } from "react";

import type { IOfferDetail } from "@/apis/offers";
import { useUpdateOffer } from "@/components/hooks/offers/useUpdateOffer";
import { useUpdateOfferFlag } from "@/components/hooks/offers/useUpdateOfferFlag";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";

import { useOffers } from "./useOffers";
import { shortenId } from "@/utils/Helpers";
import { Eye } from "lucide-react";

export default function useColumnDashboardOffers(locale: string) {
  const updateOffer = useUpdateOffer();
  const { setTrend, setNewly, removeTrend, removeNewly } = useUpdateOfferFlag();
  const [role, setRole] = useState<string>("agency");

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

  const offersQuery = useOffers({
    page: 1,
    take: 10,
  });

  const t = useTranslations("translations");

  const columns = useMemo(
    () =>
      [{
        accessorKey: "offerId",
        header: "ID",
        cell: ({ row }) => {
          const realofferId = row.original.offerId;
          const id = row.original.id;


          return (
            <span
              className="font-normal text-sm text-gray-600 select-text"
              data-real-offerid={realofferId}
              onCopy={(e) => {
                e.preventDefault();
                navigator.clipboard.writeText(realofferId ?? id);
              }}
            >
              {realofferId ?? shortenId(id)}
            </span>
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "name",
        header: t("components.table.fields.offer_name"),
        cell: ({ row }) => (
          <p>
            {locale === "ar"
              ? (row.original.nameAr || row.original.name)
              : row.original.name}
          </p>
        ),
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
        id: "actions",
        header: () => <div className="text-left"></div>,
        cell: ({ row }) => (
          <Link
            href={`/${locale}/panel/offers/${row.original.id}`}
            className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
          >
            {/* {t("common.buttons.details")} */}
            <Eye size={16} />
          </Link>
        ),
        enableSorting: false,
      },
      ] as ColumnDef<IOfferDetail>[],
    [
      locale,
      updateOffer,
      offersQuery,
      t,
      setTrend,
      setNewly,
      removeTrend,
      removeNewly,
      role,
    ]
  );

  return columns;
}
