import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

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

// Create a separate component for the edit button to handle permissions properly
const EditButton = ({
  subscription,
  locale,
  t,
  toast
}: {
  subscription: ISubscriptionSchema;
  locale: string;
  t: any;
  toast: any;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const router = useRouter();

  // Only fetch permissions when isEditing is true
  const { data: permissions } = useSubscriptionPermissions(
    subscription.user.id,
    isEditing ? subscription.id : undefined
  );

  // Effect to handle permissions check
  useEffect(() => {
    if (isEditing && permissions) {
      if (!permissions.canEdit) {
        toast({
          variant: "error",
          description: t("common.message.no_permission"),
        });
      } else {
        // Only proceed with navigation if permissions allow
        localStorage.setItem("currentSubscriptionId", subscription.id);
        // Navigate to edit page using Next.js router
        router.push(`/${locale}/panel/subscriptions/${subscription.id}/edit`);
      }
      setIsEditing(false);
    }
  }, [isEditing, permissions, subscription.id, t, toast, router, locale]);

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsEditing(true);
  };

  return (
    <Button variant="ghost" size="icon" onClick={handleEditClick}>
      <Edit className="h-4 w-4" />
    </Button>
  );
};

export default function useColumnSubscription(locale: string) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const { updateSubscription } = useUpdateSubscription();
  const router = useRouter();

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

            return (
              <div className="flex items-center gap-3">
                <EditButton
                  subscription={subscription}
                  locale={locale}
                  t={t}
                  toast={toast}
                />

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
    [locale, updateSubscription, t, toast, router]
  );

  return columns;
}
