import { useTranslations } from 'next-intl';
import React from 'react';
import UpdateCategoriesForm from '@/components/categories/EditCategoryForm';
import { Header } from '@/components/common/header';

interface EditCategoryPageProps {
    params: {
        locale: string;
        categoryId: string;
    };
}

export default function EditCategoryPage({ params: { locale, categoryId } }: EditCategoryPageProps) {
    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('pages.categories.edit_category')}
                locale={locale}
                backLink={`/${locale}/panel/categories/${categoryId}`}
                type="back"
            />
            <div className="w-full px-6 py-[28px]">
                <UpdateCategoriesForm categoryId={categoryId} locale={locale} />
            </div>
        </>
    );
}
