"use client";
import { useTranslations } from "next-intl";
import React from "react";

import { useInvoice } from "@/components/hooks/payments/useInvoice";
import { useTransactions } from "@/components/hooks/payments/useTransactions";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";

enum PaymentStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  CANCELLED = "CANCELLED",
  REFUNDED = "REFUNDED",
  SUCCESS = "SUCCESS",
}

const getStatusStyles = (status?: string) => {
  switch (status) {
    case PaymentStatus.PENDING:
      return {
        bg: "bg-yellow-100",
        text: "text-yellow-800",
        border: "border-yellow-400",
      };
    case PaymentStatus.PAID:
      return {
        bg: "bg-green-100",
        text: "text-green-800",
        border: "border-green-400",
      };
    case PaymentStatus.CANCELLED:
      return {
        bg: "bg-red-100",
        text: "text-red-800",
        border: "border-red-400",
      };
    case PaymentStatus.REFUNDED:
      return {
        bg: "bg-blue-100",
        text: "text-blue-800",
        border: "border-blue-400",
      };
    case PaymentStatus.SUCCESS:
      return {
        bg: "bg-green-100",
        text: "text-green-800",
        border: "border-green-400",
      };
    default:
      return {
        bg: "bg-gray-100",
        text: "text-gray-800",
        border: "border-gray-400",
      };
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
  const { data: transactions } = useTransactions(invoiceId);

  // const { bg, text } = getStatusStyles(invoice?.status);
  const t = useTranslations("translations");

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
        <div>
          <span>{t("components.table.fields.invoice")} #</span>
          {invoice?.invoiceId ?? ""}
        </div>
      </div>

      <div className="px-6 pb-6 pt-8">
        <div className="mb-4 w-full space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">
            {t("components.table.fields.customerInfo")}
          </p>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <div className=" w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.fullName")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.firstName} {invoice?.user?.lastName}
                </p>
              </div>
            </div>

            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.phoneNumber")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.phone}
                </p>
              </div>
            </div>

            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.email")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.user?.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        {invoice?.passports && invoice.passports.length > 0 && (
          <div className="mb-4 w-full space-y-4">
            <p className="text-base font-medium text-[#1A1A1E]">
              {t("components.table.fields.passportInfo")}
            </p>
            <hr className="w-full bg-[#F2F4F7]" />

            {invoice?.passports?.map((item, index) => {
              return (
                <>
                  <p className="text-base font-medium text-[#1A1A1E] mb-2">
                    {t("components.table.fields.passenger")} {index + 1}
                  </p>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="w-full">
                      <div className=" w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                        <p className="mb-2 text-sm font-normal text-[#51525C]">
                          {t("components.table.fields.fullName")}
                        </p>
                        <p className="text-base font-medium capitalize text-[#667085]">
                          {item?.fullName}
                        </p>
                      </div>
                    </div>
                    <div className="w-full">
                      <div className=" w-full rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                        <p className="mb-2 text-sm font-normal text-[#51525C]">
                          {t("components.table.fields.birthDate")}
                        </p>
                        <p className="text-base font-medium capitalize text-[#667085]">
                          {item?.birthDate
                            ? dateWithMonthFormatterLocale(
                              (item?.birthDate ??
                                new Date().toString()) as unknown as Date,
                              locale
                            )
                            : null}
                        </p>
                      </div>
                    </div>
                    <div className="w-full">
                      <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                        <p className="mb-2 text-sm font-normal text-[#51525C]">
                          {t("components.table.fields.passportNumber")}
                        </p>
                        <p className="text-base font-medium capitalize text-[#667085]">
                          {item?.passportNumber}
                        </p>
                      </div>
                    </div>
                    <div className="w-full">
                      <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                        <p className="mb-2 text-sm font-normal text-[#51525C]">
                          {t("components.table.fields.expirationDate")}
                        </p>
                        <p className="text-base font-medium capitalize text-[#667085]">
                          {item?.expirationDate
                            ? dateWithMonthFormatterLocale(
                              (item?.expirationDate ??
                                new Date().toString()) as unknown as Date,
                              locale
                            )
                            : null}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              );
            })}
          </div>
        )}

        <div className="mb-4 w-full space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">
            {t("components.table.fields.paymentInfo")}
          </p>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.paymentMethod")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.paymentMethod}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.amount")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.amount}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.discountAmount")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.discountAmount || 0}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.finalAmount")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {(invoice?.amount || 0) - (invoice?.discountAmount || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4 w-full space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">
            {t("pages.offer.offer_info")}
          </p>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="grid grid-cols-3 gap-4">
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.offer_name")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.offer?.name}
                </p>
              </div>
            </div>
            <div className="w-full">
              <div className=" w-full  rounded-[10px] border border-solid border-[#D0D5DD] p-3">
                <p className="mb-2 text-sm font-normal text-[#51525C]">
                  {t("components.table.fields.agency_name")}
                </p>
                <p className="text-base font-medium capitalize text-[#667085]">
                  {invoice?.agency?.agencyName}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4 w-full space-y-4 ">
          <p className="text-base font-medium text-[#1A1A1E]">
            {t("pages.invoice.transactions")}
          </p>
          <hr className="w-full bg-[#F2F4F7]" />

          <div className="w-full lg:w-1/2">
            {transactions && transactions.length > 0 ? (
              <div className="w-full overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 rtl:text-right ">
                      <th className="border-b px-4 py-3">
                        {t("components.table.fields.transactionID")}
                      </th>
                      <th className="border-b px-4 py-3">
                        {t("components.table.fields.amount")}
                      </th>
                      <th className="border-b px-4 py-3">
                        {t("components.table.fields.status")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((item) => {
                      const { bg, text, border } = getStatusStyles(
                        item?.status
                      );
                      return (
                        <tr
                          key={item?.id}
                          className="border-b last:border-none hover:bg-gray-50 rtl:text-right"
                        >
                          <td className="px-4 py-3">
                            {item?.gatewayTransactionId}
                          </td>
                          <td className="px-4 py-3">{item?.amount}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-lg border px-3 py-1 text-sm font-medium ${bg} ${text} ${border}`}
                            >
                              {item?.status && t(`common.statuses.${item.status.toLowerCase() as 'pending' | 'paid' | 'cancelled' | 'refunded' | 'expired'}`)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-2 text-gray-500">{t("components.table.emptyMessage")}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
