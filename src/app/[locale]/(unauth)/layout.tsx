'use client';

import React from 'react';

import ReactQueryProvider from '@/components/common/ReactQueryProvider';

export default function Layout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  return (
    <ReactQueryProvider>
      <div className="relative px-5 text-xl lg:px-0 [&_p]:my-6">
        <div>{props.children}</div>
      </div>
    </ReactQueryProvider>
  );
}
