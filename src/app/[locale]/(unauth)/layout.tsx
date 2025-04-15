'use client';

import React from 'react';

import ReactQueryProvider from '@/components/common/ReactQueryProvider';
import HeaderSite from '@/components/unauth/common/landing/Header';
import Footer from '@/components/unauth/common/landing/Footer';
import { useTranslations } from 'next-intl';

export default function Layout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const t = useTranslations('translations');

  return (
    <ReactQueryProvider>
      <HeaderSite locale={props.params.locale} />

      <div className="relative px-5 text-xl lg:px-0 [&_p]:my-6">
        <div>{props.children}</div>
      </div>
      <Footer locale={props.params.locale} t={t} />

    </ReactQueryProvider>
  );
}
