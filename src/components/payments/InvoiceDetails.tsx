'use client';
import { useTranslations } from 'next-intl';
import React from 'react';

import { useInvoice } from '@/components/hooks/payments/useInvoice';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

// Define Payment Status Enum
// enum PaymentStatus {
//   PENDING = 'PENDING',
//   PAID = 'PAID',
//   CANCELLED = 'CANCELLED',
//   REFUNDED = 'REFUNDED',
// }

// Function to get status styles
// const getStatusStyles = (status?: string) => {
//   switch (status) {
//     case PaymentStatus.PENDING:
//       return { bg: 'bg-yellow-100', text: 'text-yellow-800' };
//     case PaymentStatus.PAID:
//       return { bg: 'bg-green-100', text: 'text-green-800' };
//     case PaymentStatus.CANCELLED:
//       return { bg: 'bg-red-100', text: 'text-red-800' };
//     case PaymentStatus.REFUNDED:
//       return { bg: 'bg-blue-100', text: 'text-blue-800' };
//     default:
//       return { bg: 'bg-gray-100', text: 'text-gray-800' }; // Fallback for unknown statuses
//   }
// };

export default function InvoiceDetails({
  invoiceId,
  locale,
}: {
  invoiceId: string;
  locale: string;
}) {
  const { data: invoice } = useInvoice(invoiceId);
  // const { data: transactions } = useTransactions(invoiceId);

  // const { bg, text } = getStatusStyles(invoice?.status);
  const t = useTranslations('translations');

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
        <div>
          <span>
            {t('components.table.fields.invoice')}
            {' '}
            #
          </span>
          {invoice?.invoiceId ?? ''}
        </div>
      </div>

      <div className="px-6 pb-6 pt-8">
        <div className="mb-4 w-full space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">{t('components.table.fields.customerInfo')}</p>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <div className=" w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.fullName')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.firstName}
                  {' '}
                  {invoice?.user?.lastName}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.birthDate')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {dateWithMonthFormatterLocale(
                    (invoice?.user?.passport?.birthDate
                      ?? new Date().toString()) as unknown as Date,
                    locale,
                  )}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.passportNumber')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.passport?.passportNumber}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.expirationDate')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {dateWithMonthFormatterLocale(
                    (invoice?.user?.passport?.expirationDate
                      ?? new Date().toString()) as unknown as Date,
                    locale,
                  )}
                </p>
              </div>
            </div>

            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.phoneNumber')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.phone}
                </p>
              </div>
            </div>

            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.email')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4 w-full space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">{t('components.table.fields.passportInfo')}</p>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <div className=" w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.fullName')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.passport?.fullName}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.birthDate')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.passport?.birthDate
                    ? dateWithMonthFormatterLocale(
                      (invoice?.user?.passport?.birthDate
                        ?? new Date().toString()) as unknown as Date,
                      locale,
                    )
                    : null}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.passportNumber')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.passport?.passportNumber}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.expirationDate')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.passport?.expirationDate
                    ? dateWithMonthFormatterLocale(
                      (invoice?.user?.passport?.expirationDate
                        ?? new Date().toString()) as unknown as Date,
                      locale,
                    )
                    : null}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4 w-full space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">{t('components.table.fields.paymentInfo')}</p>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.paymentMethod')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.paymentMethod}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.amount')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.amount}
                </p>
              </div>
            </div>

          </div>
        </div>

        <div className="mb-4 w-full space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">{t('pages.offer.offer_info')}</p>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.offer_name')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.offer?.name}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">{t('components.table.fields.agency_name')}</p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.agency?.agencyName}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* <div className="mb-4 w-full space-y-4"> */}
        {/*  <p className="text-base font-medium text-[#1A1A1E]">{t('common.sidebar.invoice_label')}</p> */}
        {/*  <hr className="w-full bg-[#F2F4F7]" /> */}

        {/*  /!*<div>*!/ */}
        {/*  /!*  {transactions}*!/ */}
        {/*  /!*</div>*!/ */}
        {/* </div> */}
      </div>
    </div>
  );
}
