import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import type { ISubscriptionSchema } from "@/apis/subscription";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { usePaySubscription } from "./usePaySubscription";
import { useToast } from "@/components/hooks/common/use-toast";
import { useCurrentAgencyPermissions } from "./useCurrentAgencyPermissions";
import { useApproveSubscription } from "./useApproveSubscription";
import { useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import { MoreVertical } from "lucide-react";

// Define Payment Status Enum
enum PaymentStatus {
  PENDING = "PENDING",
  EXPIRED = "EXPIRED",
  ACTIVE = "ACTIVE",
  CANCELLED = "CANCELLED",
  PAID = "PAID",
}

// Function to get localized status text based on the locale
const getLocalizedStatus = (status: PaymentStatus, locale: string) => {
  const statusTranslations: Record<string, Record<PaymentStatus, string>> = {
    en: {
      PENDING: "Pending",
      EXPIRED: "Expired",
      ACTIVE: "Active",
      CANCELLED: "Cancelled",
      PAID: "Paid",
    },
    ar: {
      PENDING: "معلق",
      EXPIRED: "منتهي الصلاحية",
      ACTIVE: "نشيط",
      CANCELLED: "ملغي",
      PAID: "مدفوع",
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
    case PaymentStatus.CANCELLED:
      return { bg: "bg-gray-100", text: "text-gray-800" };
    case PaymentStatus.PAID:
      return { bg: "bg-blue-100", text: "text-blue-800" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-800" };
  }
};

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
  const { data: permissions } = useCurrentAgencyPermissions(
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
        router.push(`/${locale}/panel/agencies/${subscription.user.id}/subscription/${subscription.id}/edit`);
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

export default function useColumnAgencySubscription(locale: string) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const { updatePaySubscription } = usePaySubscription();
  const { updateApproveSubscription } = useApproveSubscription();
  const [role, setRole] = useState<string | null>(null);
  const pathname = usePathname();
  const isProfilePage = pathname.includes('/panel/profile');

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    if (storedRole) {
      setRole(storedRole);
    }
  }, []);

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
    () => {
      const baseColumns = [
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
      ] as ColumnDef<ISubscriptionSchema>[];

      // Only add the actions column if we're not on the profile page
      if (!isProfilePage) {
        baseColumns.push({
          id: "actions",
          header: () => <div className="text-left" />,
          cell: ({ row }) => {
            const subscription = row.original;
            const isPending = subscription.status === "PENDING";
            const isPaid = subscription.status === "PAID";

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
        });
      }

      return baseColumns;
    },
    [locale, t, handleApprove, handlePay, role, isProfilePage]
  );

  return columns;
}
