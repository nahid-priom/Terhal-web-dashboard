import { useTranslations } from "next-intl";
import React, { use } from "react";

import { Header } from "@/components/common/header";
import CreateCategoriesForm from "@/components/categories/CreateCategoriesForm";

interface NewCategoryPageProps {
    params: Promise<{
        locale: string;
    }>;
}

export default function NewCategoryPage(props: NewCategoryPageProps) {
    const params = use(props.params);

    const {
        locale
    } = params;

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
