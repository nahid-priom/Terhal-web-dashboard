import { useTranslations } from 'next-intl';
import React, { use } from 'react';
import { Header } from '@/components/common/header';
import CityDetails from '@/components/cities/CityDetails';

interface CityDetailsPageProps {
    params: Promise<{ cityId: string; locale: string }>;
}

export default function CityDetailsPage(props: CityDetailsPageProps) {
    const params = use(props.params);
    const { cityId, locale } = params;
    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('pages.cities.city_detail')}
                locale={locale}
                backLink={`/${locale}/panel/cities`}
                type="back"
            />
            <div className="w-full bg-white px-6 py-[28px]">
                <CityDetails cityId={cityId} locale={locale} />
            </div>
        </>
    );
}


