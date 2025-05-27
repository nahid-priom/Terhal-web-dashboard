"use client";
import { useTranslations } from "next-intl";
import React from "react";

import UsersTable from "@/components/users/UsersTable";
import { Header } from "@/components/common/header";

interface UsersListPageProps {
    params: { locale: string };
}

export default function UsersListPage({
    params: { locale },
}: UsersListPageProps) {
    const t = useTranslations("translations");


    return (
        <>
            <Header
                title={t("components.table.fields.users")}
                locale={locale}
            />

            <div className="w-full">
                <UsersTable locale={locale} />
            </div>
        </>
    );
}
