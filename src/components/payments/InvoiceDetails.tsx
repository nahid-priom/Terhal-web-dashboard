'use client';
import React from 'react';

import { useInvoice } from '@/components/hooks/payments/useInvoice';

// Define Payment Status Enum
enum PaymentStatus {
  PENDING = 'PENDING',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

// Function to get status styles
const getStatusStyles = (status?: string) => {
  switch (status) {
    case PaymentStatus.PENDING:
      return { bg: 'bg-yellow-100', text: 'text-yellow-800' };
    case PaymentStatus.PARTIALLY_PAID:
      return { bg: 'bg-orange-100', text: 'text-orange-800' };
    case PaymentStatus.PAID:
      return { bg: 'bg-green-100', text: 'text-green-800' };
    case PaymentStatus.CANCELLED:
      return { bg: 'bg-red-100', text: 'text-red-800' };
    case PaymentStatus.REFUNDED:
      return { bg: 'bg-blue-100', text: 'text-blue-800' };
    default:
      return { bg: 'bg-gray-100', text: 'text-gray-800' }; // Fallback for unknown statuses
  }
};

export default function InvoiceDetails({
  invoiceId,
  locale,
}: {
  invoiceId: string;
  locale: string;
}) {
  const { data: invoice } = useInvoice(invoiceId);

  const { bg, text } = getStatusStyles(invoice?.status);

  console.log(locale);
  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
        <div>
          <span>Invoice #</span>
          {invoice?.id ?? ''}
        </div>
      </div>

      <div className="px-6 pb-6 pt-8">
        <div className="mb-4 w-full space-y-4">
          <div className="w-full min-w-[100px] lg:w-1/4">
            <div className="flex w-full justify-between rounded-[10px] border border-solid border-[#D0D5DD] p-3">
              <div>
                <p className="mb-2 text-sm font-normal text-[#51525C]">Amount</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.amount ?? ''}
                  {' '}
                  {invoice?.currency}
                </p>
              </div>

              <div>
                <p className="mb-2 text-sm font-normal text-[#51525C]">Status</p>
                <span className={`rounded-full px-3 py-2 text-sm font-medium ${bg} ${text}`}>
                  {invoice?.status ?? 'UNKNOWN'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
