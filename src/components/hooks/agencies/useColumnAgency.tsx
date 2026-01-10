import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { Switch } from "@/components/common/switch";
import { useAgencies } from "@/components/hooks/agencies/useAgencies";
import { useUpdateAgency } from "@/components/hooks/agencies/useUpdateAgency";
import { useToast } from "@/components/hooks/common/use-toast";
import type { IAgencySchema } from "@/apis/users";
import { Eye } from "@/components/icons";
import { Chat } from "@/components/icons";

// Define Subscription Status Enum
enum SubscriptionStatus {
  PENDING = "PENDING",
  EXPIRED = "EXPIRED",
  ACTIVE = "ACTIVE",
  DEACTIVE = "DEACTIVE",
  PAID = "PAID",
}

// Function to get localized status text
const getLocalizedSubscriptionStatus = (
  status: SubscriptionStatus | null,
  locale: string
) => {
  const translations: Record<string, Record<SubscriptionStatus, string>> = {
    en: {
      PENDING: "Pending",
      EXPIRED: "Expired",
      ACTIVE: "Active",
      DEACTIVE: "Deactive",
      PAID: "Paid",
    },
    ar: {
      PENDING: "معلق",
      EXPIRED: "منتهي",
      ACTIVE: "نشط",
      DEACTIVE: "غير نشط",
      PAID: "مدفوع",
    },
  };

  return status && translations[locale]?.[status]
    ? translations[locale][status]
    : "-";
};

// Function to get badge styles
const getSubscriptionStatusStyles = (
  status: SubscriptionStatus | null
): { bg: string; text: string } => {
  switch (status) {
    case SubscriptionStatus.PENDING:
      return { bg: "bg-yellow-100", text: "text-yellow-800" };
    case SubscriptionStatus.EXPIRED:
      return { bg: "bg-red-100", text: "text-red-800" };
    case SubscriptionStatus.ACTIVE:
      return { bg: "bg-green-100", text: "text-green-800" };
    case SubscriptionStatus.PAID:
      return { bg: "bg-blue-100", text: "text-blue-800" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-800" };
  }
};

interface UseAgencyColumnsProps {
  locale: string;
}

export default function useAgencyColumns({ locale }: UseAgencyColumnsProps) {
  const t = useTranslations("translations");
  const { toast } = useToast();
  const [role, setRole] = useState<string>("agency");
  const [updatingAgencyId, setUpdatingAgencyId] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const storedRole = localStorage.getItem("role") || "agency";
    setRole(storedRole);
  }, []);

  const updateAgency = useUpdateAgency();
  const agenciesQuery = useAgencies();

  const columns = useMemo<ColumnDef<IAgencySchema>[]>(
    () => [
      {
        accessorKey: "agencyName",
        header: t("components.table.fields.agency_name"),
        enableSorting: false,
      },
      {
        accessorKey: "agencyCode",
        header: t("components.table.fields.agency_code_label"),
        cell: ({ row: { original } }) => <span>{original.agencyCode}</span>,
        enableSorting: false,
      },
      {
        accessorKey: "numberOfOffers",
        header: t("components.table.fields.number_of_offers"),
        cell: ({ row: { original } }) => (
          <Link
            href={`/${locale}/panel/offers/agency/${original.id ?? ""}`}
            className="cursor-pointer font-medium text-primary underline-offset-2 hover:underline"
          >
            {original.offerCount}
          </Link>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "status",
        header: t("components.table.fields.visibility"),
        cell: ({ row }) => {
          const isActive = row.original.status === "active";
          const isUpdating = updatingAgencyId === row.original.id;
          return role === "admin" ? (
            <Switch
              checked={isActive}
              disabled={isUpdating}
              onCheckedChange={async () => {
                try {
                  setUpdatingAgencyId(row.original.id);
                  const newStatus = isActive ? "deactivated" : "active";
                  row.original.status = newStatus;
                  await updateAgency.mutateAsync({
                    id: row.original.id,
                    data: { status: newStatus === "deactivated" ? "deactivated" : newStatus },
                  });
                  agenciesQuery.refetch();
                } catch (error: any) {
                  row.original.status = isActive ? "active" : "deactivated";
                  toast({
                    variant: "error",
                    description:
                      error?.message || "Failed to update agency status.",
                  });
                } finally {
                  setUpdatingAgencyId(null);
                }
              }}
            />
          ) : (
            <span className={isActive ? "text-green-600" : "text-red-600"}>
              {isActive ? "Active" : "Inactive"}
            </span>
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "latestSubscriptionStatus",
        header: t("components.table.fields.latestSubscriptionStatus"),
        cell: ({ row }) => {
          const status = row.original
            .latestSubscriptionStatus as SubscriptionStatus | null;
          const { bg, text } = getSubscriptionStatusStyles(status);
          const label = getLocalizedSubscriptionStatus(status, locale);

          return (
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${bg} ${text}`}
            >
              {label}
            </span>
          );
        },
        enableSorting: true,
      },
      {
        id: "actions",
        header: () => <div className="text-left" />,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Link href={`/${locale}/panel/agencies/${row.original.id}`}>
              <Eye />
            </Link>
            {role === "admin" && (
              <Link href={`/${locale}/panel/chat/?agencyId=${row.original.id}`}>
                <Chat />
              </Link>
            )}
          </div>
        ),
        enableSorting: false,
      },
    ],
    [t, locale, updateAgency, agenciesQuery, toast, role, pathname, updatingAgencyId]
  );

  return columns;
}
