import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useToast } from "@/components/hooks/common/use-toast";
import type { UserListDataSchema } from "@/components/hooks/employees/useEmployee";
import { Eye } from "@/components/icons";
import { useUsers } from "./useUsers";
import { useUpdateUser } from "./useUpdateUser";

interface UseUserColumnsProps {
    locale: string;
}

export default function useUserColumns({ locale }: UseUserColumnsProps) {
    const t = useTranslations("translations");
    const { toast } = useToast();
    const pathname = usePathname();
    const updateUser = useUpdateUser();
    const usersQuery = useUsers();

    const columns = useMemo<ColumnDef<UserListDataSchema>[]>(
        () => [
            {
                accessorKey: "agencyName",
                header: t("components.table.fields.agency_name"),
                enableSorting: true,
                cell: ({ row }) => {
                    const data = row.original;
                    if (data.role === "agency") {
                        return <span>{data.agencyName}</span>;
                    }
                    return null;
                }
            },
            {
                accessorKey: "firstName",
                header: t("components.table.fields.name"),
                enableSorting: true,
                cell: ({ row }) => {
                    const data = row.original;
                    if (data.role === "user" || data.role === "admin" || data.role === "accountant") {
                        return <span>{data.firstName} {data.lastName}</span>;
                    }
                    return null;
                }
            },
            {
                accessorKey: "email",
                header: t("components.table.fields.email"),
                enableSorting: true,
            },
            {
                accessorKey: "phone",
                header: t("components.table.fields.phoneNumber"),
                cell: ({ row }) => {
                    const data = row.original;
                    return <bdi>
                        {data?.phone}
                    </bdi>;
                },
                enableSorting: true,
            },
            {
                accessorKey: "nationality",
                header: t("components.table.fields.nationality"),
                enableSorting: true,
                cell: ({ row }) => {
                    const nationality = row.original.nationality;
                    return <span>{nationality?.name?.replace(/_/g, ' ')}</span>;
                }
            },
            {
                accessorKey: "role",
                header: t("components.table.fields.role"),
                enableSorting: true,
                cell: ({ row }) => {
                    const role = row.original.role;
                    const roleMap: Record<string, string> = {
                        "agency": t("components.table.fields.roles.agency"),
                        "user": t("components.table.fields.roles.user"),
                        "admin": t("components.table.fields.roles.admin"),
                        "accountant": t("components.table.fields.roles.accountant"),
                    };
                    return <span>{roleMap[role] || role}</span>;
                }
            },
            {
                id: "actions",
                header: () => <div className="text-left" />,
                cell: ({ row }) => (
                    <div className="flex items-center gap-3">
                        <Link href={`/${locale}/panel/users/${row.original.id}`}>
                            <Eye />
                        </Link>
                    </div>
                ),
                enableSorting: false,
            },
        ],
        [t, locale, updateUser, usersQuery, toast, pathname]
    );

    return columns;
}
