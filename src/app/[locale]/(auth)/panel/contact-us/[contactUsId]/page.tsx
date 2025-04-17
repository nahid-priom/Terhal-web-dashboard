import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import ContactUsDetails from '@/components/contact-us/ContactUsDetails';

interface AgencyDetailsPageProps {
    params: {
        contactUsId: string;
        locale: string;
    };
}
export default function AgencyDetailsPage({
    params: { contactUsId, locale },
}: AgencyDetailsPageProps) {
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
