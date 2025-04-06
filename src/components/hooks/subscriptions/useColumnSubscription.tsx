import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import type { ISubscriptionSchema } from "@/apis/subscription";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { Button } from "@/components/common/button";
import { useUpdateSubscription } from "./useUpdateSubscription";
import { Edit } from "@/components/icons";
import { useToast } from "@/components/hooks/common/use-toast";
import { useSubscriptionPermissions } from "./useSubscriptionPermissions";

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
  const styles: Record<PaymentStatus, { bg: string; text: string }> = {
    PENDING: {
      bg: "bg-yellow-50",
      text: "text-yellow-700",
    },
    EXPIRED: {
      bg: "bg-red-50",
      text: "text-red-700",
    },
    ACTIVE: {
      bg: "bg-green-50",
      text: "text-green-700",
    },
  };

  return styles[status];
};

export default function useColumnSubscription(locale: string) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const { updateSubscription } = useUpdateSubscription();
  const [editingSubscriptionId, setEditingSubscriptionId] = useState<string | null>(null);

  const columns = useMemo(
    () =>
      [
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
          enableSorting: true,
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
          enableSorting: true,
        },
        {
          accessorKey: "price",
          header: t("components.table.fields.amount"),
          enableSorting: true,
        },
        {
          accessorKey: "notes",
          header: t("components.table.fields.note"),
          enableSorting: true,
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
          enableSorting: true,
        },
        {
          id: "actions",
          header: () => <div className="text-left" />,
          cell: ({ row }) => {
            const subscription = row.original;
            const isPending = subscription.status === PaymentStatus.PENDING;

            // Only fetch permissions for the subscription being edited
            const { data: permissions } = useSubscriptionPermissions(
              editingSubscriptionId === subscription.id ? subscription.id : undefined
            );

            const handleEditClick = (e: React.MouseEvent) => {
              e.preventDefault();

              // Set the subscription being edited
              setEditingSubscriptionId(subscription.id);

              // Check permissions after they're fetched
              if (permissions && !permissions.canEdit) {
                toast({
                  variant: "error",
                  description: t("common.message.no_permission"),
                });
                return;
              }

              // Store the subscription ID in localStorage for use in the edit page
              localStorage.setItem("currentSubscriptionId", subscription.id);
              // Navigate to edit page
              window.location.href = `/${locale}/panel/subscriptions/${subscription.id}/edit`;
            };

            return (
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={handleEditClick}>
                  <Edit className="h-4 w-4" />
                </Button>

                {isPending && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateSubscription.mutate({ id: subscription.id })
                    }
                  >
                    {t("common.buttons.pay")}
                  </Button>
                )}
              </div>
            );
          },
          enableSorting: false,
        },
      ] as ColumnDef<ISubscriptionSchema>[],
    [locale, updateSubscription, t, toast, editingSubscriptionId]
  );

  return columns;
}
