"use client";
import { useTranslations } from "next-intl";
import React, { useCallback, useState } from "react";

import { useInvoice } from "@/components/hooks/payments/useInvoice";
import {
  useEditInvoiceTicket,
  useInvoiceTickets,
  useRemoveInvoiceTicket,
} from "@/components/hooks/payments/useInvoiceTickets";
import Link from "next/link";
import { Edit, Delete, Picture } from "@/components/icons";
import { Button } from "@/components/common/button";
import { FloatingTextArea } from "@/components/common/floatingTextArea";
import { useFileUpload } from "@/components/hooks/files/useUpload";
import { useToast } from "@/components/hooks/common/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { Dialog, DialogContent, DialogPortal } from "@/components/common/dialog";
import { shortenId } from "@/utils/Helpers";
import TicketSendMenu from "@/app/[locale]/(auth)/panel/bookings/[bookId]/tickets/TicketSendMenu";
import OfferDetails from "../offers/OfferDetails";
import { format } from "date-fns";
import { exportToPDF } from "./exportToPDF";
import InfoField from "./InfoField";
import ExportMenu from "./ExportMenu";
import { useExportInvoices } from "../hooks/payments/useExportInvoices";
import { IOfferDetail } from "@/apis/offers";


export default function BookDetails({
  bookId,
  locale,
}: {
  bookId: string;
  locale: string;
}) {
  const t = useTranslations("translations");
  const isAccountant =
    typeof window !== "undefined" &&
    localStorage.getItem("role") === "accountant";

  const { data: invoice } = useInvoice(bookId);
  const { data: tickets } = useInvoiceTickets(bookId);

  const editTicketMutation = useEditInvoiceTicket(bookId);
  const removeTicketMutation = useRemoveInvoiceTicket(bookId);

  const { uploadSingle } = useFileUpload();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const paymentMethodKey =
    invoice?.paymentMethod != null
      ? String(invoice.paymentMethod).replace(/\s+/g, "_").toUpperCase()
      : null;

  const walletRailKey =
    invoice?.walletRail != null
      ? String(invoice.walletRail)
        .replace(/[^A-Za-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .toUpperCase()
      : null;

  const isCreditCardRail = walletRailKey === "CREDIT_CARD";
  const isCreditCardMethod = paymentMethodKey === "CREDIT_CARD";
  const buildOfferDetailsForExport = () => {
    if (!invoice?.offer) {
      return {
        offer_name: "-",
      };
    }

    const offer: IOfferDetail = invoice.offer as unknown as IOfferDetail;

    return {
      offer_name: offer.name ?? "-",
      offer_name_ar: offer.nameAr ?? "-",
      offer_description: offer.description ?? "-",
      offer_note: offer.note ?? "-",
      offer_type: offer.offerType ?? "-",
      offer_status: offer.status ?? "-",
      offer_round_trip: offer.roundTrip ? "Yes" : "No",

      /* Locations */
      offer_from: `${offer.from?.label ?? "-"} (${offer.from?.code ?? "-"})`,
      offer_from_country: offer.from?.country?.label ?? "-",
      offer_to: `${offer.to?.label ?? "-"} (${offer.to?.code ?? "-"})`,
      offer_to_country: offer.to?.country?.label ?? "-",

      /* Dates */
      offer_start_date: offer.startDate
        ? format(new Date(offer.startDate), "yyyy-MM-dd")
        : "-",
      offer_end_date: offer.endDate
        ? format(new Date(offer.endDate), "yyyy-MM-dd")
        : "-",
      offer_expired_date: offer.expiredDate
        ? format(new Date(offer.expiredDate), "yyyy-MM-dd")
        : "-",
      offer_created_at: offer.createdAt
        ? format(new Date(offer.createdAt), "yyyy-MM-dd HH:mm")
        : "-",

      /* Pricing */
      offer_adult_price: offer.price?.adult ?? "-",
      offer_children_price: offer.price?.children ?? "-",
      offer_infant_price: offer.price?.infant ?? "-",
      offer_total_price: offer.totalPrice ?? "-",
      offer_quantity: offer.quantity ?? "-",
      offer_min_passengers: offer.personsCount ?? "-",
      offer_duration: offer.expireDuration ?? "-",

      offer_categories: offer.category?.length
        ? offer.category.map((c) => c.nameEn).join(", ")
        : "-",


    };
  };

  const [viewer, setViewer] = useState<{ src: string; mime?: string } | null>(
    null
  );

  /* =========================
     EXPORT TO PDF
  ========================== */
  const handleExportToPdf = async () => {
    if (!invoice) return;

    exportToPDF(
      {
        booking_id: invoice.invoiceId,
        customer_name: `${invoice.user?.firstName} ${invoice.user?.lastName}`,
        phone: invoice.user?.phone,
        email: invoice.user?.email,

        amount: invoice.amount,
        discount_amount: invoice.discountAmount,
        final_amount: invoice.finalAmount,

        payment_method: invoice.paymentMethod,
        status: invoice.status,
        created_at: format(new Date(invoice.createdAt), "yyyy-MM-dd hh:mm a"),

        agency_name: invoice.agency?.agencyName,

        passports:
          invoice.passports?.length > 0
            ? invoice.passports
              .map(
                (p, i) =>
                  `#${i + 1} | ${p.fullName} | ${p.passportNumber}`
              )
              .join("\n")
            : "No passengers",

        ...buildOfferDetailsForExport(),
      },
      t("components.table.fields.booking_details"),
      `booking_${bookId}.pdf`
    );
  };

  const exportMutation = useExportInvoices();
  const handleExportToExcel = async () => {
    if (!invoice) return;

    exportMutation.mutate({
      invoiceId: invoice.invoiceId,
    });
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
        <div>
          <span>{t("components.table.fields.booking_details")} #</span>
          <span className="ml-1">{shortenId(bookId)}</span>
        </div>

        <ExportMenu
          onExportPDF={handleExportToPdf}   // your existing PDF export handler
          onExportExcel={handleExportToExcel} // implement Excel export handler
        />

      </div>

      <div className="px-6 pb-6 pt-8">
        {/* Customer Info */}
        <section className="mb-6 space-y-4">
          <p className="text-base font-medium">
            {t("components.table.fields.customerInfo")}
          </p>
          <hr />

          <div className="grid grid-cols-3 gap-4">
            <InfoField
              label={t("components.table.fields.fullName")}
              value={`${invoice?.user?.firstName} ${invoice?.user?.lastName}`}

            />
            <InfoField
              label={t("components.table.fields.phoneNumber")}
              value={invoice?.user?.phone}

            />
            <InfoField
              label={t("components.table.fields.email")}
              value={invoice?.user?.email}

            />
          </div>
        </section>

        {/* Passport Info */}
        {invoice?.passports?.length && invoice?.passports?.length > 0 && (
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
                </div>
              </div>
            ))}
          </section>
        )}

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
              value={invoice?.amount}
            />
            <InfoField
              label={t("components.table.fields.finalAmount")}
              value={invoice?.finalAmount}
            />
          </div>
        </section>

        {/* Offer Info */}
        <section className="mb-6 space-y-4">
          <p className="text-base font-medium">
            {t("pages.offer.offer_info")}
          </p>
          <hr />
          <OfferDetails
            offerId={invoice?.offer?.id ?? ""}
            locale={locale}
            page="booking_details"
          />
        </section>
      </div>

      {/* Viewer */}
      <Dialog open={!!viewer} onOpenChange={(o) => !o && setViewer(null)}>
        <DialogPortal>
          <DialogContent className="max-w-full bg-white">
            {viewer && (
              <div className="flex justify-center">
                {viewer.mime?.startsWith("image/") ? (
                  <img
                    src={viewer.src}
                    alt="ticket"
                    className="max-h-[80vh]"
                  />
                ) : (
                  <iframe src={viewer.src} className="h-[80vh] w-[90vw]" />
                )}
              </div>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
}
