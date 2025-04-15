import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import EditDiscountForm from '@/components/discounts/EditDiscountForm';

interface EditDiscountPageProps {
    params: {
        discountId: string;
        locale: string;
    };
}

export default function EditDiscountPage({
    params: { discountId, locale },
}: EditDiscountPageProps) {
    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('pages.discounts.edit_discount')}
                locale={locale}
                backLink={`/${locale}/panel/discounts/${discountId}`}
                type="back"
            />

            <div className="w-full px-6 py-[28px]">
                <EditDiscountForm discountId={discountId} locale={locale} />
            </div>
        </>
    );
} 