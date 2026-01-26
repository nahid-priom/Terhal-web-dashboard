import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { useNotificationMarkAsSeen } from "./useNotificationMarkAsSeen";
import { INotificationSchema } from "@/apis/notifications";
import { CheckSquare, Eye } from "lucide-react";

interface UseNotificationColumnsProps {
  locale: string;
  onRowClick: (notification: INotificationSchema) => void;
}

export default function useNotificationColumns({
  locale,
  onRowClick,
}: UseNotificationColumnsProps) {
  const t = useTranslations("translations");
  const { markAsSeen } = useNotificationMarkAsSeen();

  const columns = useMemo<ColumnDef<INotificationSchema>[]>(() => [
    {
      accessorKey: "title",
      header: t("components.table.fields.title"),
    },
    {
      accessorKey: "type",
      header: t("components.table.fields.type"),
      cell: ({ row }) =>
        t(`components.table.types.${row.original.type.toLowerCase()}` as any),
    },
    {
      accessorKey: "message",
      header: t("components.table.fields.message"),
    },
    {
      accessorKey: "createdAt",
      header: t("components.table.fields.created_at"),
      enableSorting: true,
      sortingFn: "datetime",
      cell: ({ row }) => {
        if (!row.original.createdAt) return "-";
        return new Date(row.original.createdAt).toLocaleString(locale);
      },
    },
    {
      accessorKey: "status",
      header: t("components.table.fields.status"),
      cell: ({ row }) =>
        t(`components.table.status.${row.original.status.toLowerCase()}` as any),
    },
    {
      id: "actions",
      cell: ({ row }) => {

        return (
          <div className="flex items-center gap-2 cursor-pointer justify-start" >
            <div className="flex-1">
              <Eye onClick={() => onRowClick(row.original)} size={18} />
            </div>
            {row.original.status !== "SEEN" ?
              <button
                onClick={(e) => {
                  e.stopPropagation(); //  ONLY here
                  markAsSeen.mutate(row.original.id);
                }}
                className="px-3 py-1 text-sm"
                title={t("components.table.fields.mark_as_seen")}
              >
                <CheckSquare />
              </button> : null}
          </div>
        );
      },
    },
  ], [t, locale, markAsSeen]);

  return { columns };
}
