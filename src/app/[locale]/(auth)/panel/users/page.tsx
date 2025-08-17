"use client";
import { useTranslations } from "next-intl";
import React, { use } from "react";

import UsersTable from "@/components/users/UsersTable";
import { Header } from "@/components/common/header";

interface UsersListPageProps {
    params: Promise<{ locale: string }>;
}

export default function UsersListPage(props: UsersListPageProps) {
    const params = use(props.params);

    const {
        locale
    } = params;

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
