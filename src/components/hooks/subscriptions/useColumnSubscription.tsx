import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import type { ISubscriptionSchema } from "@/apis/subscription";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { Button } from "@/components/common/button";
import { useUpdateSubscription } from "./useUpdateSubscription";
import { Edit } from "@/components/icons";
import Link from "next/link";

// Define Payment Status Enum
enum PaymentStatus {
  PENDING = "PENDING",
  EXPIRED = "EXPIRED",
  ACTIVE = "ACTIVE",
}

// Function to get localized status text based on the locale
const getLocalizedStatus = (status: PaymentStatus, locale: string) => {
  const statusTranslations: Record<string, Record<PaymentStatus, string>> = {
    en: {
      PENDING: "Pending",
      EXPIRED: "Expired",
      ACTIVE: "Active",
    },
    ar: {
      PENDING: "معلق",
      EXPIRED: "منتهي الصلاحية",
      ACTIVE: "نشيط",
    },
  };

  return statusTranslations[locale]
    ? statusTranslations[locale][status]
    : status;
};

// Function to get status styles
const getStatusStyles = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.PENDING:
      return { bg: "bg-yellow-100", text: "text-yellow-800" };
    case PaymentStatus.EXPIRED:
      return { bg: "bg-red-100", text: "text-red-800" };
    case PaymentStatus.ACTIVE:
      return { bg: "bg-green-100", text: "text-green-800" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-800" };
  }
};

export default function useColumnSubscription(locale: string) {
  const t = useTranslations("translations");
  const { updateSubscription } = useUpdateSubscription();

  const columns = useMemo(
    () =>
      [
        {
          accessorKey: "user.username",
          header: t("components.table.fields.agency_username"),
          enableSorting: false,
        },
        {
          accessorKey: "price",
          header: t("components.table.fields.amount"),
          enableSorting: false,
        },
        {
          accessorKey: "startDate",
          header: t("components.table.fields.start_date"),
          cell: ({ row }) => (
            <div>
              {dateWithMonthFormatterLocale(
                row?.original?.startDate as unknown as Date,
                locale
              )}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "endDate",
          header: t("components.table.fields.end_date"),
          cell: ({ row }) => (
            <div>
              {dateWithMonthFormatterLocale(
                row?.original?.endDate as unknown as Date,
                locale
              )}
            </div>
          ),
          enableSorting: false,
        },
        {
          accessorKey: "notes",
          header: t("components.table.fields.note"),
          enableSorting: false,
        },
        {
          accessorKey: "status",
          header: t("components.table.fields.status"),
          cell: ({ row }) => {
            const status = row.original.status as PaymentStatus;
            const { bg, text } = getStatusStyles(status);
            const localizedStatus = getLocalizedStatus(status, locale);

            return (
              <span
                className={`rounded-full px-3 py-2 text-sm font-medium ${bg} ${text}`}
              >
                {localizedStatus}
              </span>
            );
          },
          enableSorting: false,
        },
        {
          id: "actions",
          header: () => <div className="text-left" />,
          cell: ({ row }) => (
            <div className="flex items-center gap-3">
              <Link
                href={`/${locale}/panel/agencies/${row.original.id}/subscription/edit`}
                className="cursor-pointer"
              >
                <Edit />
              </Link>

              {row.original.status === PaymentStatus.PENDING && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateSubscription.mutate({ id: row.original.id })
                  }
                >
                  {t("common.buttons.approve")}
                </Button>
              )}
            </div>
          ),
          enableSorting: false,
        },
      ] as ColumnDef<ISubscriptionSchema>[],
    [locale, updateSubscription]
  );

  return columns;
}
