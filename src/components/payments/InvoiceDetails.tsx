"use client";
import { useTranslations } from "next-intl";
import React, { useState } from "react";

import { useInvoice } from "@/components/hooks/payments/useInvoice";
import { useTransactions } from "@/components/hooks/payments/useTransactions";
import { Dialog, DialogContent, DialogPortal } from "@/components/common/dialog";

import { Button } from "../common/button";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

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
  console.log("locale", locale);
  const t = useTranslations("translations");
  const { data: invoice } = useInvoice(invoiceId);
  const { data: transactions } = useTransactions(invoiceId);
  const [viewerSrc, setViewerSrc] = useState<string | null>(null);

  const handleExport = async () => {
    if (!invoice) return;



    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let y = 800;
    const lineHeight = 20;

    const drawText = (text: string, bold = false) => {
      page.drawText(text, {
        x: 40,
        y,
        size: 12,
        font: bold ? fontBold : font,
        color: rgb(0, 0, 0),
      });
      y -= lineHeight;
    };

    // --------------------------
    // Header
    // --------------------------
    drawText("Invoice Details", true);
    y -= 10;

    drawText(`Invoice #: ${invoice.invoiceId}`);
    drawText(`Customer: ${invoice.user?.firstName} ${invoice.user?.lastName}`);
    drawText(`Phone: ${invoice.user?.phone}`);
    drawText(`Email: ${invoice.user?.email}`);

    y -= 20;
    drawText("Payment Info", true);
    y -= 10;

    drawText(`Payment Method: ${invoice.paymentMethod}`);
    drawText(`Amount: ${invoice.amount}`);
    drawText(`Discount: ${invoice.discountAmount || 0}`);
    drawText(`Final Amount: ${invoice.finalAmount}`);

    y -= 20;
    drawText("Offer Info", true);
    y -= 10;

    drawText(`Offer: ${invoice.offer?.name}`);
    drawText(`Agency: ${invoice.agency?.agencyName}`);

    // --------------------------
    // Transactions Table
    // --------------------------
    if (transactions?.length) {
      y -= 20;
      drawText("Transactions:", true);
      y -= 10;

      transactions.forEach((trx) => {
        drawText(`ID: ${trx.gatewayTransactionId}`);
        drawText(`Amount: ${trx.invoice?.finalAmount}`);
        drawText(`Status: ${trx.status}`);
        y -= 10;
      });
    }

    // --------------------------
    // Save PDF
    // --------------------------

    const pdfBytes = await pdfDoc.save();

    const blob = new Blob([pdfBytes.buffer as any], {
      type: "application/pdf",
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${invoice.invoiceId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const normalizeKey = (value: unknown) => {
    if (value == null) return null;
    return String(value)
      .trim()
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toUpperCase();
  };
  const paymentMethodKey = normalizeKey(invoice?.paymentMethod);
  const walletRailKey = normalizeKey(invoice?.walletRail);
  const isCreditCardRail = walletRailKey === 'CREDIT_CARD';
  // Apple/Google flags no longer used; we always show method label + optional wallet rail
  const isCreditCardMethod = paymentMethodKey === 'CREDIT_CARD';

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
        <div>
          <span>{t("components.table.fields.invoice")} #</span>
          {invoice?.invoiceId ?? ""}
        </div>
        {/* Export Button */}
        <Button
          onClick={handleExport}
          variant="outline"
        >
          {t("common.buttons.export_to_pdf")}
        </Button>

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
                  {paymentMethodKey ? (
                    <>
                      {t(
                        `common.paymentMethods.${paymentMethodKey as
                        | 'KNET'
                        | 'CREDIT_CARD'
                        | 'VISA'
                        | 'MASTERCARD'
                        | 'AMEX'
                        | 'APPLE_PAY'
                        | 'GOOGLE_PAY'}`,
                      )}
                      {isCreditCardRail && !isCreditCardMethod && ` (${t('common.walletRail')})`}
                      {(paymentMethodKey === 'APPLE_PAY' || paymentMethodKey === 'GOOGLE_PAY') && !walletRailKey && ` (${t('common.paymentMethods.KNET')})`}
                    </>
                  ) : (
                    String(invoice?.paymentMethod ?? '-')
                  )}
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
                  {(invoice?.finalAmount || 0)}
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
                        {t("components.table.fields.finalAmount")}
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
                          <td className="px-4 py-3">{item?.invoice?.finalAmount}</td>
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
      {/* Lightbox Viewer */}
      <Dialog open={!!viewerSrc} onOpenChange={(open) => !open && setViewerSrc(null)}>
        <DialogPortal>
          <DialogContent className="max-w-full bg-white">
            {viewerSrc && (
              <div className="flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={viewerSrc} alt="ticket" className="max-h-[80vh] w-auto" />
              </div>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
