'use client';

import React from 'react';

import ReactQueryProvider from '@/components/common/ReactQueryProvider';
import FooterSection from '@/components/unauth/common/landing/FooterSection';
import TopBar from '@/components/unauth/common/landing/TopBar';

export default function UnauthLayoutClient(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  return (
    <ReactQueryProvider>
      <TopBar />
      <div className="relative px-1 md:px-5 text-xl lg:px-0 [&_p]:my-6">
        <div>{props.children}</div>
      </div>
      <FooterSection />
    </ReactQueryProvider>
  );
}
