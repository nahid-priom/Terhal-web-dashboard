'use client';

import React from 'react';

import ReactQueryProvider from '@/components/common/ReactQueryProvider';

export default function Layout(props: { children: React.ReactNode }) {
    return (
        <ReactQueryProvider>
            {props.children}
        </ReactQueryProvider>
    );
}


