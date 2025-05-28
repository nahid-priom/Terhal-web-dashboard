import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";


import { useToast } from "@/components/hooks/common/use-toast";
import { Eye } from "@/components/icons";
import { useUpdateBanner } from "./useUpdateBanner";
import { useBanners } from "./useBanners";
import type { IBannerSchema } from "@/apis/banner";
import { Switch } from "@/components/common/switch";


interface UseBannerColumnsProps {
  locale: string;
}

export default function useBannerColumns({ locale }: UseBannerColumnsProps) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const pathname = usePathname();
  const [updatingBannerId, setUpdatingBannerId] = useState<string | null>(null);

  const updateBanner = useUpdateBanner();
  const bannersQuery = useBanners();

  const columns = useMemo<ColumnDef<IBannerSchema>[]>(
    () => [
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
        accessorKey: "url",
        header: t("components.table.fields.url"),
        enableSorting: false,
      },
      {
        accessorKey: "visibility",
        header: t("components.table.fields.visibility"),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Switch
              checked={row.original.visibility}
              disabled={updatingBannerId === row.original.id}
              onCheckedChange={() => {
                setUpdatingBannerId(row.original.id);
                updateBanner.updateBanner.mutate({
                  id: row.original.id,
                  data: {
                    visibility: !row.original.visibility,
                  },
                }, {
                  onSettled: () => {
                    setUpdatingBannerId(null);
                  }
                });
              }}
            />
          </div>
        ),
        enableSorting: false,
      },
      {
        id: "actions",
        header: () => <div className="text-left" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Link href={`/${locale}/panel/banners/${row.original.id}`}>
              <Eye />
            </Link>

          </div>
        ),
        enableSorting: false,
      },
    ],
    [t, locale, updateBanner, bannersQuery, toast, pathname]
  );

  return columns;
}
