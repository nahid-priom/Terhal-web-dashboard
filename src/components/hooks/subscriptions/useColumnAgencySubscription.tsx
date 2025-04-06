import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo, useEffect, useState } from "react";

import type { ISubscriptionSchema } from "@/apis/subscription";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { Button } from "@/components/common/button";
import { useUpdateSubscription } from "./useUpdateSubscription";
import { Edit } from "@/components/icons";
import { useToast } from "@/components/hooks/common/use-toast";
import { useCurrentAgencyPermissions } from "./useCurrentAgencyPermissions";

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


export default function useColumnAgencySubscription(locale: string) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const { updateSubscription } = useUpdateSubscription();
  const [role, setRole] = useState<string | null>(null);
  const [editingSubscriptionId, setEditingSubscriptionId] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      setRole(storedRole);
    }
  }, []);

  const handleApprove = async (id: string) => {
    try {
      await updateSubscription.mutateAsync({ id });
      toast({
        variant: "success",
        description: t("common.message.item_updated"),
      });
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.errors?.[0] ||
        error?.response?.data?.error ||
        "An error occurred";
      toast({
        variant: "error",
        description: errorMessage,
      });
    }
  };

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
            const isPending = subscription.status === "PENDING";

            // Only fetch permissions for the subscription being edited
            const { data: permissions } = useCurrentAgencyPermissions(
              subscription.user.id,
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
              window.location.href = `/${locale}/panel/agencies/${subscription.user.id}/subscription/${subscription.id}/edit`;
            };

            return (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={handleEditClick}>
                  <Edit className="h-4 w-4" />
                </Button>

                {isPending && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleApprove(subscription.id)}
                  >
                    {t("common.buttons.pay")}
                  </Button>
                )}
              </div>
            );
          },
        },
      ] as ColumnDef<ISubscriptionSchema>[],
    [locale, t, handleApprove, role, editingSubscriptionId]
  );

  return columns;
}
