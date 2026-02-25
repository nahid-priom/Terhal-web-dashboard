import { use } from 'react';

import SettingsContent from '@/components/settings/SettingsContent';

interface SettingsPageProps {
    params: Promise<{ locale: string }>;
}

export default function SettingsPage(props: SettingsPageProps) {
    const { locale } = use(props.params);

    return (
        <>
            {/* <Header
                title={t('common.sidebar.settings_label')}
                locale={locale}
            /> */}
            <div className="w-full bg-white px-6 py-[28px]">
                <SettingsContent locale={locale} />
            </div>
        </>
    );
}


