import React from 'react';

import { Header } from '@/components/common/header';
import InvoiceDetails from '@/components/payments/InvoiceDetails';

interface InvoiceDetailsPageProps {
  params: {
    invoiceId: string;
    locale: string;
  };
}

export default function InvoiceDetailsPage({
  params: { invoiceId, locale },
}: InvoiceDetailsPageProps) {
  return (
    <>
      <Header
        title="Invoice Detail"
        locale={locale}
        backLink={`/${locale}/panel/invoices`}
        type="back"
      />

      <div className="w-full bg-white px-6 py-[28px]">
        <InvoiceDetails invoiceId={invoiceId} locale={locale} />
      </div>
    </>
  );
}
