import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";

import type { IRequestSchema } from "@/apis/request";
import { Airplane, Eye, RoundTrip, Trash } from "@/components/icons";
import { dateTimeFormatterLocale } from "@/utils/locale-date";
import { formatDurationToMinutesSeconds } from "@/utils/dateUtils";

// Live countdown component
function LiveCountdown({
  minutesStr,
  updatedAtStr
}: {
  minutesStr: string;
  updatedAtStr: string;
}) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (!minutesStr || !updatedAtStr) {
      setRemainingSeconds(null);
      return;
    }

    const minutesNum = parseFloat(minutesStr);
    const updatedAtMs = new Date(updatedAtStr).getTime();

    if (isNaN(minutesNum) || isNaN(updatedAtMs)) {
      setRemainingSeconds(null);
      return;
    }

    const expireAtMs = updatedAtMs + minutesNum * 60 * 1000;

    const updateCountdown = () => {
      const now = Date.now();
      const remaining = Math.floor((expireAtMs - now) / 1000);
      setRemainingSeconds(remaining <= 0 ? null : remaining);
    };

    // Update immediately
    updateCountdown();

    // Update every second
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [minutesStr, updatedAtStr]);

  if (remainingSeconds === null) {
    return <div>-</div>;
  }

  return (
    <div>
      {formatDurationToMinutesSeconds(remainingSeconds, {
        seconds: "s",
        minutes: "m",
        hours: "h",
        and: "and",
      })}
    </div>
  );
}

export default function useRequestColumns(
  locale: string,
  onDelete?: (id: string) => void
) {
  const t = useTranslations("translations");
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "agency"); // Fallback role if `role` is not set
  }, []);

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "requestId",
          header: t("components.table.fields.requestId"),
          cell: ({ row }) => <div className="en-medium">{row.original.requestId}</div>,
          enableSorting: false,
        },
        {
          accessorKey: "destination",
          header: t("components.table.fields.destination"),
          cell: ({ row }) => (
            <div className="flex items-center justify-between gap-1 ">
              {(row.original.offerType === "flightOnly" ||
                row.original.offerType === "fullPackage") && (
                  <>
                    {locale === "ar"
                      ? row?.original?.from?.labelAr
                      : row?.original?.from?.label}
                    <div>
                      {row?.original?.roundTrip ? <RoundTrip /> : <Airplane />}
                    </div>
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
              <div className="flex w-fit items-center gap-1 rounded-lg border border-[#D0D5DD] bg-white p-1 text-xs font-medium text-[#344054]">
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
              {dateTimeFormatterLocale(
                (row.original.createdAt ?? new Date()) as unknown as Date,
                locale
              )}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "expireDate",
          header: t("components.table.fields.expireDate"),
          cell: ({ row }) => (
            <div>
              {row.original.expireDate
                ? dateTimeFormatterLocale(
                  row.original.expireDate as unknown as Date,
                  locale
                )
                : "-"}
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
          accessorKey: "travelers",
          header: t("components.table.fields.travelers"),
          cell: ({ row }) => (
            <div className="flex gap-2">
              {row.original.travelers.adult &&
                row.original.travelers.adult > 0 ? (
                <div className="w-fit rounded-full flex items-center justify-center  min-w-fit border border-[#E9D7FE] bg-[#F9F5FF] px-1.5 py-0.5 text-[10px] font-medium text-[#6941C6]">
                  {row.original.travelers.adult}{" "}
                  {t("components.table.fields.adult_type")}
                </div>
              ) : null}

              {row.original.travelers.children &&
                row.original.travelers.children > 0 ? (
                <div className="w-fit rounded-full flex items-center justify-center  min-w-fit border border-[#B2DDFF] bg-[#EFF8FF] px-1.5 py-0.5 text-[10px] font-medium text-[#175CD3]">
                  {row.original.travelers.children}{" "}
                  {t("components.table.fields.children_type")}
                </div>
              ) : null}

              {row.original.travelers.infant &&
                row.original.travelers.children > 0 ? (
                <div className="w-fit rounded-full flex items-center justify-center  min-w-fit border border-[#5E9EA6] bg-[#EFF8FF] px-1.5 py-0.5 text-[10px] font-medium text-[#5E9EA6]">
                  {row.original.travelers.infant}{" "}
                  {t("components.table.fields.infant_type")}
                </div>
              ) : null}
            </div>
          ),
          enableSorting: false,
        },

        {
          accessorKey: "responseCount",
          header: t("components.table.fields.responseCount"),
          cell: ({ row }) => (
            <div>
              {row.original.responseCount > 0
                ? t("components.table.fields.yes")
                : t("components.table.fields.no")}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "latestResponseExpireDuration",
          header: t("components.table.fields.latestResponseExpireDuration"),
          cell: ({ row }) => {
            const minutesStr = row.original.latestResponseExpireDuration;
            const updatedAtStr = (row.original as any).latestResponseUpdatedAt;

            return (
              <LiveCountdown
                minutesStr={minutesStr || ""}
                updatedAtStr={updatedAtStr || ""}
              />
            );
          },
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
        // {
        //   accessorKey: "description",
        //   size: 200,
        //   header: t("components.table.fields.customerNote"),
        //   cell: ({ row }) => (
        //     <div
        //       className="max-w-[200px] truncate"
        //       title={row.original.description}
        //     >
        //       {row.original.description}
        //     </div>
        //   ),
        //   enableSorting: false,
        // },
        {
          id: "actions",
          header: () => <div className="text-left"></div>,
          cell: ({ row: { original } }) => (
            <div className="flex gap-2 items-center">
              <Link
                href={`/${locale}/panel/requests/${original.id}`}
                className="text-blue-600 hover:text-blue-800"
              >
                <Eye />
              </Link>

              {role === "admin" &&
                original.status !== "expired" &&
                original.status !== "closed" && (
                  <div
                    className="text-blue-600 hover:text-blue-800"
                    onClick={() => onDelete?.(original.id)}
                  >
                    <Trash />
                  </div>
                )}
            </div>
          ),
          enableSorting: false,
        },
      ] as ColumnDef<IRequestSchema>[],
    [locale, onDelete] // Add dependencies
  );

  return columns;
}
