import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import ContactUsDetails from '@/components/contact-us/ContactUsDetails';

interface AgencyDetailsPageProps {
    params: Promise<{
        contactUsId: string;
        locale: string;
    }>;
}
export default function AgencyDetailsPage(props: AgencyDetailsPageProps) {
    const params = use(props.params);

    const {
        contactUsId,
        locale
    } = params;

    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('pages.contact_us.contact_us_detail')}
                locale={locale}
                backLink={`/${locale}/panel/contact-us`}
                type="back"
            />
            <div className="w-full bg-white px-6 py-[28px]">
                <ContactUsDetails contactUsId={contactUsId} />
            </div>
        </>
    );
}
