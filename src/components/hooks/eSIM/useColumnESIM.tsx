import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { Button } from "@/components/common/button";
import { IInvoice } from "@/apis/invoices";
import { useUpdateEsimStatus } from "../payments/useUpdateEsimStatus";



// Function to get status styles

export default function useColumnEsim(
  locale: string,
) {
  const t = useTranslations("translations");
  const { mutate: updateEsimStatus, isPending } = useUpdateEsimStatus();

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "destination",
          header: t("components.table.fields.destination"),
          cell: ({ row }: { row: { original: IInvoice } }) => (
            <div className="flex items-center capitalize justify-between gap-2">
              {locale === "ar"
                ? `${row?.original?.offer?.to?.labelAr} / ${row?.original?.offer?.to?.country?.labelAr}`
                : `${row?.original?.offer?.to?.label} / ${row?.original?.offer?.to?.country?.label}`}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "esimStatus",
          header: t("components.table.fields.request_status"),
          cell: ({ row }: { row: { original: IInvoice } }) => {
            const { esimStatus } = row.original;

            let bgColor = "bg-[#12284A]"; // Default for "responded"
            let label = t("components.table.fields.requested");

            if (esimStatus === "PENDING") {
              bgColor = "bg-[#5E9EA6]";
              label = t("components.table.fields.pending");
            } else if (esimStatus === "DONE") {
              bgColor = "bg-gray-500";
              label = t("components.table.fields.done");
            }

            return (
              <div className="flex w-fit items-center gap-2 rounded-lg border border-[#D0D5DD] bg-white px-2.5 py-1 text-sm font-medium text-[#344054]">
                <div className={`size-1.5 rounded-full ${bgColor}`} />
                {label}
              </div>
            );
          },
          enableSorting: true,
        },

        {
          accessorKey: "user",
          header: t("components.table.fields.customer"),
          cell: ({ row }: { row: { original: IInvoice } }) => (
            <div>
              {row.original.user.firstName} {row.original.user.lastName}
            </div>
          ),
          enableSorting: true,
        },


        {
          accessorKey: "customerEmail",
          header: t("components.table.fields.customerEmail"),
          cell: ({ row }: { row: { original: IInvoice } }) => (
            <div>
              {row.original.user.email}
            </div>
          ),
          enableSorting: false,
        },

        {
          accessorKey: "action",
          header: () => <div className="text-left"></div>,
          cell: ({ row }: { row: { original: IInvoice } }) => {
            const esimStatus = row.original.esimStatus || "REQUESTED"; // Default to REQUESTED if not set

            const handleMarkAsPending = () => {
              // Update eSIM status to PENDING
              updateEsimStatus({
                id: row.original.id,
                data: "PENDING"
              });
            };

            const handleMarkAsPaid = () => {
              // Update eSIM status to PAID
              updateEsimStatus({
                id: row.original.id,
                data: "DONE"
              });
            };

            // Disable button if status is PAID
            if (esimStatus === "DONE") {
              return (
                <div className="relative">
                  <Button variant="outline" disabled>
                    {t("common.buttons.done")}
                  </Button>
                </div>
              );
            }

            // Show "Mark as Pending" button if status is REQUESTED
            if (esimStatus === "REQUESTED") {
              return (
                <div className="relative">
                  <Button
                    variant="outline"
                    onClick={handleMarkAsPending}
                    disabled={isPending}
                  >
                    {isPending ? t("common.buttons.loading") || "Loading..." : t("common.buttons.mark_as_pending")}
                  </Button>
                </div>
              );
            }

            // Show "Mark as Paid" button if status is PENDING
            if (esimStatus === "PENDING") {
              return (
                <div className="relative">
                  <Button
                    variant="outline"
                    onClick={handleMarkAsPaid}
                    disabled={isPending}
                  >
                    {isPending ? t("common.buttons.loading") || "Loading..." : t("common.buttons.mark_as_done")}
                  </Button>
                </div>
              );
            }

            // Default case (should not happen with the current logic)
            return null;
          },
          enableSorting: false,
        },
      ] as ColumnDef<IInvoice>[],
    [locale] // Add dependencies
  );

  return columns;
}
