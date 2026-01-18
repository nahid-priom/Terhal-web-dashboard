'use client';

import { useTranslations } from 'next-intl';
import React, { useState, useEffect, use } from 'react';

import { Header } from '@/components/common/header';
import { Plus } from '@/components/icons';
import OffersTable from '@/components/offers/OffersTable';
import { useCurrentUserAgencyPermissions } from '@/components/hooks/agencies/useCurrentUserAgencyPermissions';
import { useToast } from '@/components/hooks/common/use-toast';

interface AgencyOffersListPageProps {
    params: Promise<{
        locale: string;
        agencyId: string
    }>;
}

export default function AgencyOffersListPage(props: AgencyOffersListPageProps) {
    const params = use(props.params);

    const {
        locale
    } = params;

    const t = useTranslations('translations');
    const [role, setRole] = useState<string | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const storedRole = localStorage.getItem("role");
        setRole(storedRole || "agency");
    }, []);

    const { data: permissions } = useCurrentUserAgencyPermissions({
        enabled: role === "agency"
    });

    // Determine if user can create offers based on role or permissions
    const canCreateOffers = role === "admin" || permissions?.canCreateOffers;

    // Handle button click - show toast if no permission
    const handleButtonClick = () => {
        if (!canCreateOffers) {
            toast({
                variant: "error",
                description: t("validationMessages.un_subscribed_msg"),
            });
        }
    };

    return (
        <>
            <Header
                title={t('pages.offer.title')}
                locale={locale}
                createLink={canCreateOffers ? "/panel/offers/new" : undefined}
                buttonLabel={t('common.buttons.create')}
                buttonIcon={<Plus />}
                type="default"
                onButtonClick={!canCreateOffers ? handleButtonClick : undefined}
            />

            <div className="w-full">
                <OffersTable locale={locale} agencyId={params.agencyId ?? ""} />
            </div>
        </>
    );
}
