import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { usePathname } from "next/navigation";


import { useToast } from "@/components/hooks/common/use-toast";
import { Eye } from "@/components/icons";
import { useCategories } from "./useCategories";
import type { CategoryListDataSchema } from "@/apis/categories";
import Image from "next/image";

interface UseCategoryColumnsProps {
  locale: string;
}

export default function useCategoryColumns({ locale }: UseCategoryColumnsProps) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const pathname = usePathname();



  const categoriesQuery = useCategories();

  const columns = useMemo<ColumnDef<CategoryListDataSchema>[]>(
    () => [
      {
        accessorKey: "icon",
        header: t("components.table.fields.icon"),
        enableSorting: false,
        cell: ({ row }) => (
          <Image src={row.original.icon} alt={row.original.nameAr} width={50} height={50} />
        ),
      },
      {
        accessorKey: "nameAr",
        header: t("components.table.fields.name_ar"),
        enableSorting: false,
      },
      {
        accessorKey: "nameEn",
        header: t("components.table.fields.name_en"),
        enableSorting: false,
      },
      {
        id: "actions",
        header: () => <div className="text-left" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Link href={`/${locale}/panel/categories/${row.original.id}`}>
              <Eye />
            </Link>

          </div>
        ),
        enableSorting: false,
      },
    ],
    [t, locale, categoriesQuery, toast, pathname]
  );

  return columns;
}
