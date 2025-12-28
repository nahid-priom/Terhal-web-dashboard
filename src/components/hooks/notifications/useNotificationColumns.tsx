import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

import { useToast } from "@/components/hooks/common/use-toast";
import { useNotifications } from "./useNotifications";
import { useNotificationMarkAsSeen } from "./useNotificationMarkAsSeen";
import { INotificationSchema } from "@/apis/notifications";

interface UseNotificationColumnsProps {
  locale: string;
}

export default function useNotificationColumns({ locale }: UseNotificationColumnsProps) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const pathname = usePathname();
  const { markAsSeen } = useNotificationMarkAsSeen();
  const notificationsQuery = useNotifications();

  // Sorting state for createdAt only
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo<ColumnDef<INotificationSchema>[]>(() => [
    {
      accessorKey: "title",
      header: t("components.table.fields.title"),
      enableSorting: false, // non-clickable
      cell: ({ row }) => <div onClick={(e) => e.stopPropagation()}>{row.original.title}</div>,
    },
    {
      accessorKey: "type",
      header: t("components.table.fields.type"),
      enableSorting: false, // non-clickable
      cell: ({ row }) => {
        const type = row.original.type;
        return (
          <div onClick={(e) => e.stopPropagation()}>
            {t(
              ("components.table.types." + type.toLowerCase()) as
              | "components.table.types.new_invoice"
              | "components.table.types.new_request"
              | "components.table.types.new_message"
              | "components.table.types.offer_approved"
              | "components.table.types.booking_status_change_approved"
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "message",
      header: t("components.table.fields.message"),
      enableSorting: false, // non-clickable
      cell: ({ row }) => <div onClick={(e) => e.stopPropagation()}>{row.original.message}</div>,
    },
    {
      accessorKey: "createdAt",
      header: t("components.table.fields.created_at"),
      enableSorting: true, // only sortable column
      cell: ({ row }) => {
        const createdAt = row.original.createdAt;
        if (!createdAt) return "-";
        const date = new Date(createdAt);
        return date.toLocaleString(locale, {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
      },
      sortingFn: "datetime",
    },
    {
      accessorKey: "status",
      header: t("components.table.fields.status"),
      enableSorting: false, // non-clickable
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <div onClick={(e) => e.stopPropagation()}>
            {t(
              ("components.table.status." + status.toLowerCase()) as
              | "components.table.status.seen"
              | "components.table.status.unseen"
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const notification = row.original;
        if (notification.status === "SEEN") return null;

        return (
          <button
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={(e) => {
              e.stopPropagation(); // prevent row click
              markAsSeen.mutate(notification.id);
            }}
            disabled={markAsSeen.isPending}
          >
            {t("components.table.fields.mark_as_seen")}
          </button>
        );
      },
    },
  ], [t, locale, notificationsQuery, toast, pathname, markAsSeen]);

  return { columns, sorting, setSorting };
}
