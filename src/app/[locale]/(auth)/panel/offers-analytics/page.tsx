"use client";

import React from "react";

import { Header } from "@/components/common/header";
import { OffersPerTimeframe } from "@/components/dashboard/OffersPerTimeframe";

export default function OffersAnalyticsPage({
    params: { locale },
}: {
    params: { locale: string };
}) {
    return (
        <>
            <Header
                title="Offers Analytics"
                locale={locale}
                type="default"
            />

            <div className="px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold tracking-tight">Offers Analytics</h1>
                    <p className="text-gray-500 mt-2">
                        View and analyze offers metrics over different timeframes
                    </p>
                </div>

                <div className="space-y-8">
                    <OffersPerTimeframe />
                </div>
            </div>
        </>
    );
} 