'use client';

import { useTranslations } from 'next-intl';
import React, { useState, useEffect } from 'react';

import { Header } from '@/components/common/header';
import { Plus } from '@/components/icons';
import OffersTable from '@/components/offers/OffersTable';
import { useCurrentUserAgencyPermissions } from '@/components/hooks/agencies/useCurrentUserAgencyPermissions';

interface OffersListPageProps {
  params: {
    locale: string;
  };
}

export default function OffersListPage({ params: { locale } }: OffersListPageProps) {
  const t = useTranslations('translations');
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole || "agency");
  }, []);

  const { data: permissions } = useCurrentUserAgencyPermissions({
    enabled: role === "agency"
  });

  return (
    <>
      <Header
        title={t('pages.offer.title')}
        locale={locale}
        createLink={permissions?.canCreateOffers ? "/panel/offers/new" : undefined}
        buttonLabel={permissions?.canCreateOffers ? t('common.buttons.create') : undefined}
        buttonIcon={permissions?.canCreateOffers ? <Plus /> : undefined}
        type="default"
      />

      <div className="w-full">
        <OffersTable locale={locale} />
      </div>
    </>
  );
}
