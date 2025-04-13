import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import type { ISubscriptionSchema } from "@/apis/subscription";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { useToast } from "@/components/hooks/common/use-toast";
import { useSubscriptionPermissions } from "./useSubscriptionPermissions";
import { usePaySubscription } from "./usePaySubscription";
import { useApproveSubscription } from "./useApproveSubscription";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { MoreVertical } from "lucide-react";

// Define Payment Status Enum
enum PaymentStatus {
  PENDING = "PENDING",
  EXPIRED = "EXPIRED",
  ACTIVE = "ACTIVE",
  PAID = "PAID",
}

// Function to get localized status text based on the locale
const getLocalizedStatus = (status: PaymentStatus, locale: string) => {
  const statusTranslations: Record<string, Record<PaymentStatus, string>> = {
    en: {
      PENDING: "Pending",
      EXPIRED: "Expired",
      ACTIVE: "Active",
      PAID: "Paid",
    },
    ar: {
      PENDING: "معلق",
      EXPIRED: "منتهي الصلاحية",
      ACTIVE: "نشيط",
      PAID: "مدفوع",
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
    PAID: {
      bg: "bg-blue-50",
      text: "text-blue-700",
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
    <button
      className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
      onClick={handleEditClick}
    >
      {t("common.buttons.edit")}
    </button>
  );
};

export default function useColumnSubscription(locale: string) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const { updatePaySubscription } = usePaySubscription();
  const { updateApproveSubscription } = useApproveSubscription();

  const router = useRouter();

  const handleApprove = async (id: string) => {
    try {
      await updateApproveSubscription.mutateAsync({ id });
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

  const handlePay = async (id: string) => {
    try {
      // Call the API to pay for the subscription
      await updatePaySubscription.mutateAsync({ id });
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
            const isPending = subscription.status === PaymentStatus.PENDING;
            const isPaid = subscription.status === PaymentStatus.PAID;

            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="h-5 w-5 cursor-pointer">
                    <MoreVertical />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="min-w-[8rem] rounded-md bg-white z-30 p-1 shadow-md">
                  <DropdownMenuItem asChild>
                    <EditButton
                      subscription={subscription}
                      locale={locale}
                      t={t}
                      toast={toast}
                    />
                  </DropdownMenuItem>

                  {isPending && (
                    <DropdownMenuItem asChild>
                      <button
                        className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                        onClick={() => handlePay(subscription.id)}
                      >
                        {t("common.buttons.pay")}
                      </button>
                    </DropdownMenuItem>
                  )}

                  {isPaid && (
                    <DropdownMenuItem asChild>
                      <button
                        className="flex w-full cursor-pointer items-center rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100"
                        onClick={() => handleApprove(subscription.id)}
                      >
                        {t("common.buttons.active")}
                      </button>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
          enableSorting: false,
        },
      ] as ColumnDef<ISubscriptionSchema>[],
    [locale, handlePay, handleApprove, t, toast, router]
  );

  return columns;
}
