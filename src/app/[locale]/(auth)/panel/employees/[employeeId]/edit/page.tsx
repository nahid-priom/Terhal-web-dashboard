import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import EditEmployeeForm from '@/components/employees/EditEmployeeForm';
interface EditEmployeePageProps {
    params: Promise<{
        locale: string;
        employeeId: string;
    }>;
}

export default function EditEmployeePage(props: EditEmployeePageProps) {
    const params = use(props.params);

    const {
        locale,
        employeeId
    } = params;

    const t = useTranslations('translations');

    return (
        <>
            <Header
                title={`${t('common.buttons.edit')} ${t('pages.employee.title')}`}
                locale={locale}
                backLink={`/${locale}/panel/employees`}
                type="back"
            />
            <div className="w-full px-6 py-[28px]">
                <EditEmployeeForm employeeId={employeeId} locale={locale} />
            </div>
        </>
    );
}


