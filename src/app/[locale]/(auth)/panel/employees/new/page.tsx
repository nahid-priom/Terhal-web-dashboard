import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import CreateEmployeeForm from '@/components/employees/CreateEmployeeForm';

interface NewEmployeePageProps {
    params: {
        locale: string;
    };
}

export default function NewEmployeePage({
    params: { locale },
}: NewEmployeePageProps) {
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


