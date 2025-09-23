import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import EditCityForm from '@/components/cities/EditCityForm';
import { Header } from '@/components/common/header';

interface EditCityPageProps {
    params: Promise<{ locale: string; cityId: string }>;
}

export default function EditCityPage(props: EditCityPageProps) {
    const params = use(props.params);
    const { locale, cityId } = params;
    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('pages.cities.edit_city')}
                locale={locale}
                backLink={`/${locale}/panel/cities/${cityId}`}
                type="back"
            />
            <div className="w-full px-6 py-[28px]">
                <EditCityForm cityId={cityId} locale={locale} />
            </div>
        </>
    );
}


