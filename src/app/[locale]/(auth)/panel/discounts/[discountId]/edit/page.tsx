import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import EditDiscountForm from '@/components/discounts/EditDiscountForm';

interface EditDiscountPageProps {
    params: Promise<{
        discountId: string;
        locale: string;
    }>;
}

export default function EditDiscountPage(props: EditDiscountPageProps) {
    const params = use(props.params);

    const {
        discountId,
        locale
    } = params;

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