"use client";
import { useTranslations } from "next-intl";
import React, { use } from "react";

import CitiesTable from "@/components/cities/CitiesTable";
import { Header } from "@/components/common/header";
import { Plus } from "@/components/icons";

interface CitiesListPageProps {
    params: Promise<{ locale: string }>;
}

export default function CitiesListPage(props: CitiesListPageProps) {
    const params = use(props.params);
    const { locale } = params;
    const t = useTranslations("translations");

    return (
        <>
            <Header
                title={t("pages.cities.title")}
                locale={locale}
                createLink={"/panel/cities/new"}
                buttonLabel={t("common.buttons.create")}
                buttonIcon={<Plus />}
            />

            <div className="w-full">
                <CitiesTable locale={locale} />
            </div>
        </>
    );
}


