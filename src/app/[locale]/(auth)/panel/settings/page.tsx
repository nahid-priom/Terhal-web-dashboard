import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import SettingsContent from '@/components/settings/SettingsContent';

interface SettingsPageProps {
    params: Promise<{ locale: string }>;
}

export default function SettingsPage(props: SettingsPageProps) {
    const { locale } = use(props.params);
    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={t('common.sidebar.settings_label')}
                locale={locale}
                type="back"
                backLink={`/${locale}/panel/dashboard`}
            />
            <div className="w-full bg-white px-6 py-[28px]">
                <SettingsContent locale={locale} />
            </div>
        </>
    );
}


