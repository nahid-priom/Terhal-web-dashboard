import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useRouter } from "next/navigation";

import type { ISubscriptionSchema } from "@/apis/subscription";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { useToast } from "@/components/hooks/common/use-toast";





export default function useColumnEsim(locale: string) {
  const t = useTranslations("translations");
  const { toast } = useToast();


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
      ] as ColumnDef<ISubscriptionSchema>[],
    [locale, t, toast, router]
  );

  return columns;
}
