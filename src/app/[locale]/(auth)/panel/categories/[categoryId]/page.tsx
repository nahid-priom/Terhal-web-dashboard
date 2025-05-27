import { useTranslations } from 'next-intl';
import React from 'react';
import { Header } from '@/components/common/header';
import CategoryDetails from '@/components/categories/CategoryDetails';

interface CategoryDetailsPageProps {
    params: {
        categoryId: string;
        locale: string;
    };
}
export default function CategoryDetailsPage({
    params: { categoryId, locale },
}: CategoryDetailsPageProps) {
    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('pages.categories.category_detail')}
                locale={locale}
                backLink={`/${locale}/panel/categories`}
                type="back"
            />
            <div className="w-full bg-white px-6 py-[28px]">
                <CategoryDetails categoryId={categoryId} locale={locale} />
            </div>
        </>
    );
}
