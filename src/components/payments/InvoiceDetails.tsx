"use client";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { useInvoice } from "@/components/hooks/payments/useInvoice";
import { useTransactions } from "@/components/hooks/payments/useTransactions";
import { Dialog, DialogContent, DialogPortal } from "@/components/common/dialog";
import { Button } from "../common/button";
import OfferDetails from "../offers/OfferDetails";
import { exportToPDF } from "./exportToPDF";
import { format } from "date-fns";
import InfoField from "./InfoField";
import { useDownloadInvoicePdf, useExportInvoices } from "../hooks/payments/useExportInvoices";
import ExportMenu from "./ExportMenu";
import OfferInfoCard from "../offers/OfferInfoCard";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { getUserRole } from "@/utils/Helpers";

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
      return { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-400" };
    case PaymentStatus.PAID:
      return { bg: "bg-green-100", text: "text-green-800", border: "border-green-400" };
    case PaymentStatus.CANCELLED:
      return { bg: "bg-red-100", text: "text-red-800", border: "border-red-400" };
    case PaymentStatus.REFUNDED:
      return { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-400" };
    case PaymentStatus.SUCCESS:
      return { bg: "bg-green-100", text: "text-green-800", border: "border-green-400" };
    default:
      return { bg: "bg-gray-100", text: "text-gray-800", border: "border-gray-400" };
  }
};

export default function InvoiceDetails({ invoiceId, locale }: { invoiceId: string; locale: string }) {
  const t = useTranslations("translations");
  const { data: invoice } = useInvoice(invoiceId);
  const { data: transactions } = useTransactions(invoiceId);
  const [viewerSrc, setViewerSrc] = useState<string | null>(null);
  /* =========================
      DOWNLOAD PDF FROM BACKEND
   ========================== */
  const downloadPdfMutation = useDownloadInvoicePdf();

  /* =========================
     EXPORT TO PDF (client-side)
  ========================== */
  const handleExportToPdf = async () => {
    if (!invoice) return;
    downloadPdfMutation.mutate({ invoiceId: invoice.invoiceId });
  };

  /* =========================
     EXPORT TO EXCEL
  ========================== */
  const exportMutation = useExportInvoices();
  const handleExportToExcel = () => {
    exportMutation.mutate({
      invoiceId: invoice?.invoiceId,
    });
  };



  /* =========================
     UTILS
  ========================== */
  const normalizeKey = (value: unknown) => {
    if (value == null) return null;
    return String(value)
      .trim()
      .replace(/[^A-Za-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .toUpperCase();
  };
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    const role = getUserRole();
    setUserRole(role ?? 'agency')
  }, [])

  const paymentMethodKey =
    invoice?.upaymentsPaymentMethod != null
      ? String(invoice.upaymentsPaymentMethod).replace(/\s+/g, "_").toUpperCase()
      : null;

  const walletRailKey = normalizeKey(invoice?.walletRail);
  const isCreditCardRail = walletRailKey === "CREDIT_CARD";
  const isCreditCardMethod = paymentMethodKey === "CREDIT_CARD";
  const appFee = (invoice?.finalAmount || 0) - (invoice?.amount || 0);

  const { bg, text, border } = getStatusStyles(invoice?.status);

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
        <div>
          <span>{t("components.table.fields.invoice")} #</span>
          {invoice?.invoiceId ?? ""}
        </div>

        <ExportMenu
          onExportPDF={handleExportToPdf}   // your existing PDF export handler
          onExportExcel={handleExportToExcel} // implement Excel export handler
        />
      </div>

      <div className="px-6 pb-6 pt-8">
        {/* Customer Info */}
        <div className="mb-4 space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">
            {t("components.table.fields.customerInfo")}
          </p>
          <hr className="bg-[#F2F4F7]" />

          <div className="grid grid-cols-3 gap-4">
            <InfoField
              label={t("components.table.fields.fullName")}
              value={`${invoice?.user?.firstName} ${invoice?.user?.lastName}`}
            />
            <InfoField
              label={t("components.table.fields.phoneNumber")}
              value={invoice?.user?.phone}
              dir="ltr"
              type="phone"
            />
            <InfoField
              label={t("components.table.fields.email")}
              value={invoice?.user?.email}
              type="email"
            />
          </div>
        </div>


        {/* Passport Info */}
        {invoice?.passports?.length && invoice?.passports?.length > 0 ? (
          <section className="mb-6 space-y-4">
            <p className="text-base font-medium">
              {t("components.table.fields.passportInfo")}
            </p>
            <hr />

            {invoice?.passports.map((p, i) => (
              <div key={i}>
                <p className="mb-2 font-medium">
                  {t("components.table.fields.passenger")} {i + 1}
                </p>

                <div className="grid grid-cols-3 gap-4">
                  <InfoField
                    label={t("components.table.fields.fullName")}
                    value={p.fullName}

                  />
                  <InfoField
                    label={t("components.table.fields.birthDate")}
                    value={
                      p.birthDate
                        ? dateWithMonthFormatterLocale(
                          p.birthDate as unknown as Date,
                          locale
                        )
                        : "-"
                    }
                  />
                  <InfoField
                    label={t("components.table.fields.passportNumber")}
                    value={p.passportNumber}

                  />
                  <InfoField
                    label={t("components.table.fields.nationality")}
                    value={typeof p?.nationality === "string" ? p.nationality : locale == 'en' ? p?.nationality?.nationality || "-" : p?.nationality?.nationalityAr || "-"}

                  />
                  <InfoField
                    label={t("components.table.fields.expirationDate")}
                    value={
                      p.expirationDate
                        ? dateWithMonthFormatterLocale(
                          p.expirationDate as unknown as Date,
                          locale
                        )
                        : "-"
                    }

                  />
                </div>
              </div>
            ))}
          </section>
        ) : null}

        {/* Payment Info */}
        <section className="mb-6 space-y-4">
          <p className="text-base font-medium">
            {t("components.table.fields.paymentInfo")}
          </p>
          <hr />

          <div className="grid grid-cols-3 gap-4">
            <InfoField
              label={t("components.table.fields.paymentMethod")}
              value={
                paymentMethodKey
                  ? `${t(
                    `common.paymentMethods.${paymentMethodKey as
                    | "KNET"
                    | "CREDIT_CARD"
                    | "VISA"
                    | "MASTERCARD"
                    | "AMEX"
                    | "APPLE_PAY"
                    | "GOOGLE_PAY"}`
                  )}${isCreditCardRail && !isCreditCardMethod ? " (Wallet)" : ""
                  }`
                  : invoice?.paymentMethod
              }
            />
            <InfoField
              label={t("components.table.fields.amount")}
              value={invoice?.amount?.toFixed(3)}
            />
            <InfoField
              label={t("components.table.fields.finalAmount")}
              value={invoice?.finalAmount?.toFixed(3)}
            />
            {appFee && appFee > 0 ? <InfoField
              label={t("components.table.fields.appFee")}
              value={appFee?.toFixed(3)}
            /> : null}
          </div>
        </section>
        {/* agency info */}
        {
          (invoice?.agency && userRole == 'admin') ? (
            <div className="my-3">
              <>
                <InfoField
                  label={t("components.table.fields.agency")}
                  value={invoice?.agency?.agencyName}
                />
              </>
            </div>
          ) : null
        }
        {/* Offer Info */}
        <section className="mb-6 space-y-4">
          <p className="text-base font-medium">
            {t("pages.offer.offer_info")}
          </p>
          <hr />
          <div className="mt-2 w-full space-y-4">
            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.offer_name")}
                message={invoice?.request?.id ? 'Request' : invoice?.offer?.name ?? ""}
              />
            </div>

            {!invoice?.request?.id && <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.offer_name_ar")}
                message={invoice?.offer?.nameAr ?? ""}
              />
            </div>}
          </div>
          {/* <button className="text-sm font-medium text-white p-3 rounded-md bg-primary-300 hover:bg-primary-200 mt-4 ml-4">
                   {t("components.table.fields.offer_detail")}
                 </button> */}
        </section>

        {/* Transactions */}
        <div className="mb-4 space-y-4">
          <p className="text-base font-medium text-[#1A1A1E]">
            {t("pages.invoice.transactions")}
          </p>
          <hr className="bg-[#F2F4F7]" />

          <div className="w-full lg:w-2/3">
            {invoice?.gatewayInvoiceId ? (
              <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                <table className="w-full border-collapse text-left rtl:text-right">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700">
                      <th className="border-b px-4 py-3">
                        {t("components.table.fields.transactionID")}
                      </th>
                      <th className="border-b px-4 py-3">
                        {t("components.table.fields.finalAmount")}
                      </th>
                      <th className="border-b px-4 py-3">
                        {t("components.table.fields.status")}
                      </th>
                      <th className="border-b px-4 py-3">

                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice?.status && (
                      <tr

                        className="border-b last:border-none hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">
                          {invoice?.gatewayInvoiceId ?? "_"}
                        </td>
                        <td className="px-4 py-3">
                          {invoice?.finalAmount}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-lg border px-3 py-1 text-sm font-medium ${bg} ${text} ${border}`}
                          >
                            {invoice?.status &&
                              t(
                                `common.statuses.${invoice.status.toLowerCase() as
                                | "pending"
                                | "paid"
                                | "cancelled"
                                | "refunded"
                                | "expired"}`
                              )}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-primary-400" role="button" onClick={handleExportToPdf}>
                          Invoice-{invoice?.invoiceId}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500">
                {t("components.table.emptyMessage")}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      <Dialog open={!!viewerSrc} onOpenChange={(o) => !o && setViewerSrc(null)}>
        <DialogPortal>
          <DialogContent className="max-w-full bg-white">
            {viewerSrc && (
              <div className="flex items-center justify-center">
                <img
                  src={viewerSrc}
                  alt="ticket"
                  className="max-h-[80vh] w-auto"
                />
              </div>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
