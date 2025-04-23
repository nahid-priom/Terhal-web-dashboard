"use client";
import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState, useEffect } from "react";

import { useUpdateOffer } from "@/components/hooks/offers/useUpdateOffer";
import { useUpdateOfferFlag } from "@/components/hooks/offers/useUpdateOfferFlag";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";

import { useRequests } from "./useRequests";
import { Airplane } from "@/components/icons";
import { IRequestSchema } from "@/apis/request";
import { RoundTrip } from "@/components/icons";

export default function useColumnRequestOffers(locale: string) {
  const updateOffer = useUpdateOffer();
  const { setTrend, setNewly, removeTrend, removeNewly } = useUpdateOfferFlag();
  const [role, setRole] = useState<string>("agency");

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

  const requestsQuery = useRequests({
    page: 1,
    take: 10,
  });

  const t = useTranslations("translations");

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "destination",
          header: t("components.table.fields.destination"),
          cell: ({ row }) => (
            <div className="flex items-center justify-between gap-2">
              {(row.original.offerType === "flightOnly" ||
                row.original.offerType === "fullPackage") && (
                  <>
                    {locale === "ar"
                      ? row?.original?.from?.labelAr
                      : row?.original?.from?.label}
                    {row?.original?.roundTrip ? <RoundTrip /> : <Airplane />}
                  </>
                )}

              {locale === "ar"
                ? row?.original?.to?.labelAr
                : row?.original?.to?.label}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "responseStatus",
          header: t("components.table.fields.status"),
          cell: ({ row }) => {
            const { status } = row.original;

            let bgColor = "bg-[#12284A]"; // Default for "responded"
            let label = t("components.table.fields.responded");

            if (status === "not-responded") {
              bgColor = "bg-[#5E9EA6]";
              label = t("components.table.fields.not-responded");
            } else if (status === "expired") {
              bgColor = "bg-red-500";
              label = t("components.table.fields.expired");
            } else if (status === "paid") {
              bgColor = "bg-green-500";
              label = t("components.table.fields.paid");
            } else if (status === "closed") {
              bgColor = "bg-gray-500";
              label = t("components.table.fields.closed");
            }

            return (
              <div className="flex w-fit items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 text-sm font-medium text-[#344054]">
                <div className={`size-1.5 rounded-full ${bgColor}`} />
                {label}
              </div>
            );
          },
          enableSorting: false,
        },
        {
          accessorKey: "requestDate",
          header: t("components.table.fields.requestDate"),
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
          accessorKey: "user",
          header: t("components.table.fields.customer"),
          cell: ({ row }) => (
            <div>
              {row.original.user.firstName} {row.original.user.lastName}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "description",
          size: 200,
          header: t("components.table.fields.customerNote"),
          cell: ({ row }) => (
            <div
              className="max-w-[200px] truncate"
              title={row.original.description}
            >
              {row.original.description}
            </div>
          ),
          enableSorting: false,
        },
        {
          id: "actions",
          header: () => <div className="text-left"></div>,
          cell: ({ row }) => (
            <Link
              href={`/${locale}/panel/requests/${row.original.id}`}
              className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
            >
              {t("common.buttons.details")}
            </Link>
          ),
          enableSorting: false,
        },
      ] as ColumnDef<IRequestSchema>[],
    [
      locale,
      updateOffer,
      requestsQuery,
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
