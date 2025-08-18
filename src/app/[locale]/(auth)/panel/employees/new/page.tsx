import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import CreateEmployeeForm from '@/components/employees/CreateEmployeeForm';

interface NewEmployeePageProps {
    params: Promise<{
        locale: string;
    }>;
}

export default function NewEmployeePage(props: NewEmployeePageProps) {
    const params = use(props.params);

    const {
        locale
    } = params;

    const t = useTranslations('translations');
    return (
        <>
            <Header
                title={t('pages.employee.inviteEmployee')}
                locale={locale}
                backLink={`/${locale}/panel/employees`}
                type="back"
            />

            <div className="w-full px-6 py-[28px]">
                <CreateEmployeeForm locale={locale} />
            </div>
        </>
    );
}


