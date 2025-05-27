import { useTranslations } from "next-intl";
import React from "react";

import { Header } from "@/components/common/header";
import CreateCategoriesForm from "@/components/categories/CreateCategoriesForm";

interface NewCategoryPageProps {
    params: {
        locale: string;
    };
}

export default function NewCategoryPage({
    params: { locale },
}: NewCategoryPageProps) {
    const t = useTranslations("translations");
    return (
        <>
            <Header
                title={t("pages.categories.add_category")}
                locale={locale}
                backLink={`/${locale}/panel/categories`}
                type="back"
            />

            <div className="w-full px-6 py-[28px]">
                <CreateCategoriesForm locale={locale} />
            </div>
        </>
    );
}
