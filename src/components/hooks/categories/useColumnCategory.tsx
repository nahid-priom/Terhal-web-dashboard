import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { usePathname } from "next/navigation";


import { useToast } from "@/components/hooks/common/use-toast";
import { Eye } from "@/components/icons";
import { useCategories, useUpdateCategoryVisibility } from "./useCategories";
import type { CategoryListDataSchema } from "@/apis/categories";
import Image from "next/image";

interface UseCategoryColumnsProps {
  locale: string;
  refetch: () => void
}

export default function useCategoryColumns({ locale, refetch }: UseCategoryColumnsProps) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const pathname = usePathname();

  const { mutateAsync: updateVisibility, isPending } =
    useUpdateCategoryVisibility();

  const columns = useMemo<ColumnDef<CategoryListDataSchema>[]>(
    () => [
      {
        accessorKey: "icon",
        header: t("components.table.fields.icon"),
        enableSorting: false,
        cell: ({ row }) => (
          <Image
            src={row.original.icon}
            alt={row.original.nameAr}
            width={50}
            height={50}
          />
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

      // Visibility Switch Column
      {
        accessorKey: "isVisible",
        header: t("components.table.fields.visibility"),
        enableSorting: false,
        cell: ({ row }) => {
          const { id, isVisible } = row.original;

          return (
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={isVisible}
                disabled={isPending}
                className="sr-only peer"
                onChange={async () => {
                  try {
                    await updateVisibility({
                      id,
                      isVisible: !isVisible,
                    });

                    refetch()
                    toast({
                      description: t("common.message.item_updated"),
                    });
                  } catch {
                    toast({
                      variant: "error",
                      description: t("common.message.update_failed"),
                    });
                  }
                }}
              />
              <div className="peer h-6 w-11 rounded-full bg-gray-300 peer-checked:bg-primary-400 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-full" />
            </label>
          );
        },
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
    [t, locale, toast, updateVisibility, isPending]
  );

  return columns;
}
