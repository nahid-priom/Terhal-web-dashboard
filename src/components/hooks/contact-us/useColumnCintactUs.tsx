import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useToast } from "@/components/hooks/common/use-toast";
import { Eye } from "@/components/icons";
import { useContactUs } from "./usecontactUs";
import { ContactUsListDataSchema } from "@/apis/contactUs";




interface UseContactUsColumnsProps {
  locale: string;
}

export default function useContactUsColumns({ locale }: UseContactUsColumnsProps) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const pathname = usePathname();


  const contactUsQuery = useContactUs();

  const columns = useMemo<ColumnDef<ContactUsListDataSchema>[]>(
    () => [
      {
        accessorKey: "name",
        header: t("components.table.fields.name"),
        enableSorting: false,
      },
      {
        accessorKey: "email",
        header: t("components.table.fields.email"),
        cell: ({ row: { original } }) => <span>{original.email}</span>,
        enableSorting: false,
      },
      {
        accessorKey: "message",
        header: t("components.table.fields.message"),
        cell: ({ row: { original } }) => <span>{original.message}</span>,
        enableSorting: false,
      },
      {
        id: "actions",
        header: () => <div className="text-left" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Link href={`/${locale}/panel/agencies/${row.original.id}`}>
              <Eye />
            </Link>

          </div>
        ),
        enableSorting: false,
      },
    ],
    [t, locale, contactUsQuery, toast, pathname]
  );

  return columns;
}
