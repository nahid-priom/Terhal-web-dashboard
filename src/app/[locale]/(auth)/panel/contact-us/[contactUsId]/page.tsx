import { useTranslations } from 'next-intl';
import React from 'react';

import AgencyDetails from '@/components/agencies/AgencyDetails';
import { Header } from '@/components/common/header';

interface AgencyDetailsPageProps {
    params: {
        agencyId: string;
        locale: string;
    };
}
export default function AgencyDetailsPage({
    params: { agencyId, locale },
}: AgencyDetailsPageProps) {
    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('pages.agency.agency_detail')}
                locale={locale}
                backLink={`/${locale}/panel/agencies`}
                type="back"
            />
            <div className="w-full bg-white px-6 py-[28px]">
                <AgencyDetails agencyId={agencyId} locale={locale} />
            </div>
        </>
    );
}
