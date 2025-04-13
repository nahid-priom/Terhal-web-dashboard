import React from "react";

import { Header } from "@/components/common/header";
import EditAgenciesSubscriptionForm from "@/components/subscriptions/EditSubscriptionsForm";

interface EditAgencySubscriptionPageProps {
    params: {
        subscriptionId: string;
        locale: string;
    };
}
export default function EditAgencySubscriptionPage({
                                                       params: { subscriptionId, locale },
                                                   }: EditAgencySubscriptionPageProps) {
    return (
        <>
            <Header
                title="Agency subscription"
                locale={locale}
                backLink={`/${locale}/panel/subscriptions`}
                type="back"
            />
            <div className="w-full bg-white px-6 py-[28px]">
                <EditAgenciesSubscriptionForm subscriptionId={subscriptionId} locale={locale} />
            </div>
        </>
    );
}
