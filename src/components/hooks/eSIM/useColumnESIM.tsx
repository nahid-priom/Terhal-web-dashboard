import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { IRequestSchema } from "@/apis/request";
import { Airplane, RoundTrip } from "@/components/icons";
import { Button } from "@/components/common/button";



// Function to get status styles

export default function useColumnEsim(
  locale: string,
) {
  const t = useTranslations("translations");

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "destination",
          header: t("components.table.fields.destination"),
          cell: ({ row }: { row: { original: IRequestSchema } }) => (
            <div className="flex items-center justify-between gap-2">
              {(row.original.offerType === "flightOnly" ||
                row.original.offerType === "fullPackage") && (
                  <>
                    {locale === "ar"
                      ? `${row?.original?.from?.labelAr}/${row?.original?.from?.country?.labelAr}`
                      : `${row?.original?.from?.label}/${row?.original?.from?.country?.label}`}
                    {row?.original?.roundTrip ? <RoundTrip /> : <Airplane />}
                  </>
                )}

              {locale === "ar"
                ? `${row?.original?.to?.labelAr}/${row?.original?.to?.country?.labelAr}`
                : `${row?.original?.to?.label}/${row?.original?.to?.country?.label}`}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "requestStatus",
          header: t("components.table.fields.request_status"),
          cell: ({ row }: { row: { original: IRequestSchema } }) => {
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
          accessorKey: "user",
          header: t("components.table.fields.customer"),
          cell: ({ row }: { row: { original: IRequestSchema } }) => (
            <div>
              {row.original.user.firstName} {row.original.user.lastName}
            </div>
          ),
          enableSorting: false,
        },


        {
          accessorKey: "customerEmail",
          header: t("components.table.fields.customerEmail"),
          cell: ({ row }: { row: { original: IRequestSchema } }) => (
            <div>
              {row.original.user.email}
            </div>
          ),
          enableSorting: false,
        },

        {
          accessorKey: "action",
          header: () => <div className="text-left"></div>,
          cell: ({ row }: { row: { original: IRequestSchema } }) => {
            const handleMarkAsResponded = () => {
              // Logic to mark the request as responded
              console.log(`Marking request ${row.original.id} as responded`);
            };

            return (
              <div className="relative">
                <Button variant="outline" onClick={handleMarkAsResponded}>
                  {t("components.table.fields.markAsResponded")}
                </Button>
              </div>
            );
          },
          enableSorting: false,
        },
      ] as ColumnDef<IRequestSchema>[],
    [locale] // Add dependencies
  );

  return columns;
}
