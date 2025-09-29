import { useTranslations } from "next-intl";
import React, { use } from "react";

import CreateCityForm from "@/components/cities/CreateCityForm";
import { Header } from "@/components/common/header";

interface NewCityPageProps {
    params: Promise<{ locale: string }>;
}

export default function NewCityPage(props: NewCityPageProps) {
    const params = use(props.params);
    const { locale } = params;
    const t = useTranslations("translations");
    return (
        <>
            <Header
                title={t("pages.cities.add_city")}
                locale={locale}
                backLink={`/${locale}/panel/cities`}
                type="back"
            />

            <div className="w-full px-6 py-[28px]">
                <CreateCityForm locale={locale} />
            </div>
        </>
    );
}


