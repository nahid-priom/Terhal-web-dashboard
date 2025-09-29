"use client";
import { useTranslations } from "next-intl";
import React, { use } from "react";

import AirlinesTable from "@/components/airlines/AirlinesTable";
import { Header } from "@/components/common/header";

interface AirlinesListPageProps {
    params: Promise<{ locale: string }>;
}

export default function AirlinesListPage(props: AirlinesListPageProps) {
    const params = use(props.params);

    const { locale } = params;

    const t = useTranslations("translations");

    return (
        <>
            <Header
                title={t("pages.airlines.title")}
                locale={locale}
            />

            <div className="w-full">
                <AirlinesTable locale={locale} />
            </div>
        </>
    );
}


