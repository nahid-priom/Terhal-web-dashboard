'use client';

import { useTranslations } from 'next-intl';
import React, { use } from 'react';

import { Header } from '@/components/common/header';
import SubscriptionDetails from '@/components/subscriptions/SubscriptionDetails';
import EditProfileForm from '@/components/profile/EditProfileForm';
import EditAdminProfileForm from '@/components/profile/AdminProfile';

export default function ProfilePage(
    props: {
        params: Promise<{ locale: string }>;
    }
) {
    const params = use(props.params);

    const {
        locale
    } = params;

    const t = useTranslations('translations');

    return (
        <>

            <div className="w-full px-6 py-9 space-y-6">
                <EditAdminProfileForm locale={locale} />
            </div>
        </>
    );
}
