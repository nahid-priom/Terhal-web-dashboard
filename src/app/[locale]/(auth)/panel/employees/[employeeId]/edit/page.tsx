import { useTranslations } from 'next-intl';
import React from 'react';

import { Header } from '@/components/common/header';
import EditEmployeeForm from '@/components/employees/EditEmployeeForm';
interface EditEmployeePageProps {
    params: {
        locale: string;
        employeeId: string;
    };
}

export default function EditEmployeePage({ params: { locale, employeeId } }: EditEmployeePageProps) {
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


