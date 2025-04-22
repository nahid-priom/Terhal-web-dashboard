import type { ColumnDef } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useToast } from "@/components/hooks/common/use-toast";
import { ContactUsListDataSchema } from "@/apis/contactUs";
import Link from "next/link";
import { Eye } from "@/components/icons";
import { useContactsUs } from "./useContactsUs";



interface UseContactUsColumnsProps {
  locale: string;
}

export default function useContactUsColumns({ locale }: UseContactUsColumnsProps) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const pathname = usePathname();


  const contactUsQuery = useContactsUs();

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
        cell: ({ row: { original } }) => (
          <span title={original.message}>
            {original.message.length > 100
              ? `${original.message.substring(0, 100)}...`
              : original.message}
          </span>
        ),
        enableSorting: false,
      },
      {
        id: "actions",
        header: () => <div className="text-left" />,
        cell: ({ row: { original } }) => (
          <div className="flex items-center gap-2">
            <Link href={`/${locale}/panel/contact-us/${original.id}`}>
              <Eye className="h-5 w-5 cursor-pointer text-gray-600 hover:text-gray-900" />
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
