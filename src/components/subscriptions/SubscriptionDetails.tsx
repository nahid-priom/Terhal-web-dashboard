import React from 'react';

import ActiveSubscription from '@/components/subscriptions/ActiveSubscription';
import SubscriptionHistory from '@/components/subscriptions/SubscriptionHistory';

export default function SubscriptionDetails({ locale }: { locale: string }) {
  return (
    <div className="">
      <ActiveSubscription locale={locale} />
      <SubscriptionHistory locale={locale} />
    </div>
  );
}
