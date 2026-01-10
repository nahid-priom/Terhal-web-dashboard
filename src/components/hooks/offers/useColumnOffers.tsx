"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState, useEffect } from "react";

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
import { dateFormatterLocale } from "@/utils/locale-date";
import { MoreVertical } from "lucide-react";


import { useConfirmOffer } from "./useConfirmOffer";
import { shortenId } from "@/utils/Helpers";

export default function useOfferColumns(locale: string, refetch: () => void) {
  const updateOffer = useUpdateOffer();
  const { setTrend, setNewly, removeTrend, removeNewly, isLoading } = useUpdateOfferFlag();
  const [role, setRole] = useState<string>("agency");
  const [updatingOfferId, setUpdatingOfferId] = useState<string | null>(null);
  const confirmOffer = useConfirmOffer();

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);


  const t = useTranslations("translations");

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "offerId",
          header: "ID",
          cell: ({ row }) => {
            const realofferId = row.original.offerId;
            const id = row.original.id;


            return (
              <span
                className="font-normal text-sm text-gray-600 select-text"
                data-real-offerId={realofferId}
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
                ? row.original.nameAr || row.original.name
                : row.original.name}
            </p>
          ),
          enableSorting: false,
        },
        ...(role !== "agency"
          ? [
            {
              accessorKey: "agency.agencyName",
              header: t("components.table.fields.agency_name"),
              enableSorting: false,
            },
          ]
          : []),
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
              {dateFormatterLocale(
                row.original.startDate as unknown as Date,
                locale
              )}
              {row.original.endDate && (
                <>
                  {" "}
                  |{" "}
                  {dateFormatterLocale(
                    row.original.endDate as unknown as Date,
                    locale
                  )}
                </>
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
              {dateFormatterLocale(
                (row.original.createdAt ?? new Date()) as unknown as Date,
                locale
              )}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "offerType",
          header: t("components.table.fields.package_type"),
          cell: ({ row }) => (
            <div>
              {row.original.offerType === "hotelOnly" && (
                <div>{t("components.table.fields.only_hotel")}</div>
              )}
              {row.original.offerType === "flightOnly" && (
                <div>{t("components.table.fields.only_flight")}</div>
              )}
              {row.original.offerType === "fullPackage" && (
                <div>{t("components.table.fields.full_package")}</div>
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
          accessorKey: "offerStatusBadge",
          header: t("components.table.fields.status"),
          cell: ({ row }) => {
            const isActive = row.original.status === "active";
            const isDeactive = row.original.status === "deactive";
            const isPending = row.original.status === "pending";
            const isAExpired = row.original.status === "expired";

            return (
              <span
                className={`px-3 py-1 text-xs font-medium rounded-md ${isActive
                  ? "bg-green-100 text-green-700"
                  : isPending ? "bg-blue-100 text-blue-700" : isDeactive ? "bg-gray-200 text-gray-500" : "bg-red-100 text-red-700"
                  }`}
              >
                {isActive ? "Active" : isPending ? "Pending" : isDeactive ? "Deactive" : "Expired"}
              </span>
            );
          },
          enableSorting: false,
        },

        {
          accessorKey: "roundTrip",
          header: t("components.table.fields.round_trip"),
          cell: ({ row }) => (
            <div>
              {row.original.roundTrip
                ? t("components.table.fields.yes")
                : t("components.table.fields.no")}
            </div>
          ),
          enableSorting: false,
        },
        ...(role !== "agency"
          ? [
            {
              accessorKey: "flag",
              header: t("components.table.fields.flags"),
              cell: ({ row }: { row: any }) => (
                <>
                  {isLoading && updatingOfferId === row.original.id ?
                    <span className="text-sm text-gray-500 opacity-70">Updating...</span>
                    :
                    <div className="capitalize">
                      {row.original.flags?.join(", ")}
                    </div>}
                </>
              ),
            },
            // {
            //   accessorKey: "status",
            //   header: t("components.table.fields.visibility"),
            //   cell: ({ row }: { row: any }) =>
            //     row.original.status === "soldOut" ? (
            //       <span className="text-sm font-medium text-red-600">
            //         {t("components.table.fields.soldOut")}
            //       </span>
            //     ) : (
            //       <Switch
            //         checked={row.original.status === "active"}
            //         onCheckedChange={async () => {
            //           if (row.original.status === "soldOut") {
            //             const { toast } = await import(
            //               "@/components/hooks/common/use-toast"
            //             );
            //             toast({
            //               variant: "error",
            //               description: "This offer is sold out",
            //             });
            //             return;
            //           }
            //           try {
            //             const newStatus =
            //               row.original.status === "active"
            //                 ? "deactive"
            //                 : "active";

            //             setUpdatingOfferId(row.original.id);

            //             await updateOffer.mutateAsync({
            //               id: row.original.id,
            //               data: { status: newStatus },
            //             });

            //             refetch();
            //           } catch (error: any) {
            //             console.error(
            //               "Error updating offer status:",
            //               error
            //             );
            //           } finally {
            //             setUpdatingOfferId(null);
            //           }
            //         }}
            //         disabled={updatingOfferId === row.original.id}
            //       />
            //     ),
            //   enableSorting: false,
            // },
          ]
          : []),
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
                {role === "admin" && (
                  <>
                    {/* Trend/Newly flags */}
                    {row.original.flags?.includes("trend") ? (
                      <DropdownMenuItem asChild>
                        <button
                          className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                          onClick={async () => {
                            await removeTrend(row.original.id);
                            setUpdatingOfferId(row.original.id);
                            refetch();
                          }}
                        >
                          {t("common.buttons.remove_trend")}
                        </button>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem asChild>
                        <button
                          className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                          onClick={async () => {
                            await setTrend(row.original.id);
                            setUpdatingOfferId(row.original.id);
                            refetch();
                          }}
                        >
                          {t("common.buttons.make_trend")}
                        </button>
                      </DropdownMenuItem>
                    )}
                    {row.original.flags?.includes("newly") ? (
                      <DropdownMenuItem asChild>
                        <button
                          className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                          onClick={async () => {
                            await removeNewly(row.original.id);
                            setUpdatingOfferId(row.original.id);
                            refetch();
                          }}
                        >
                          {t("common.buttons.remove_newly")}
                        </button>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem asChild>
                        <button
                          className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                          onClick={async () => {
                            await setNewly(row.original.id);
                            setUpdatingOfferId(row.original.id);
                            refetch();
                          }}
                        >
                          {t("common.buttons.make_newly")}
                        </button>
                      </DropdownMenuItem>
                    )}

                    {/*  Show Activate Offer only if NOT active */}
                    {row.original.status !== "active" && (
                      <DropdownMenuItem asChild>
                        <button
                          className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                          onClick={async () => {
                            try {
                              await confirmOffer.mutateAsync(
                                row.original.id
                              );
                              refetch();
                              const { toast } = await import(
                                "@/components/hooks/common/use-toast"
                              );
                              toast({
                                variant: "success",
                                description: "Offer activated successfully",
                              });
                            } catch (err) {
                              console.error(
                                "Error activating offer:",
                                err
                              );
                              const { toast } = await import(
                                "@/components/hooks/common/use-toast"
                              );
                              toast({
                                variant: "error",
                                description: "Failed to activate offer",
                              });
                            }
                          }}
                        >
                          {t("common.buttons.confirm_offer")}
                        </button>
                      </DropdownMenuItem>
                    )}
                  </>
                )}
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
    [
      locale,
      updateOffer,
      t,
      setTrend,
      setNewly,
      removeTrend,
      removeNewly,
      role,
      updatingOfferId,
    ]
  );

  return columns;
}
