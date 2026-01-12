"use client";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";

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
import { getUserRole, shortenId } from "@/utils/Helpers";
import TicketSendMenu from "@/app/[locale]/(auth)/panel/bookings/[bookId]/tickets/TicketSendMenu";
import OfferDetails from "../offers/OfferDetails";
import { format } from "date-fns";
import { exportToPDF } from "./exportToPDF";
import InfoField from "./InfoField";
import ExportMenu from "./ExportMenu";
import { useDownloadInvoicePdf, useExportInvoices } from "../hooks/payments/useExportInvoices";
import { IOfferDetail } from "@/apis/offers";
import OfferInfoCard from "../offers/OfferInfoCard";


export default function BookDetails({
  bookId,
  locale,
}: {
  bookId: string;
  locale: string;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDescription, setEditingDescription] = useState("");
  const [editingFile, setEditingFile] = useState<File | null>(null);
  const [editingSubmitting, setEditingSubmitting] = useState(false);
  const [editingPreviewUrl, setEditingPreviewUrl] = useState<string | null>(null);
  const t = useTranslations("translations");

  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    const role = getUserRole();
    setUserRole(role ?? 'agency')
  }, [])

  const isAccountant =
    typeof window !== "undefined" &&
    userRole === "accountant";



  const { data: invoice } = useInvoice(bookId);
  const { data: tickets } = useInvoiceTickets(bookId);

  const editTicketMutation = useEditInvoiceTicket(bookId);
  const removeTicketMutation = useRemoveInvoiceTicket(bookId);

  const { uploadSingle } = useFileUpload();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const paymentMethodKey =
    invoice?.upaymentsPaymentMethod != null
      ? String(invoice.upaymentsPaymentMethod).replace(/\s+/g, "_").toUpperCase()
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
      offer_name_ar: decodeURI(offer.nameAr ?? "-"),
      offer_type: offer.offerType ?? "-",
      offer_round_trip: offer.roundTrip ? "Yes" : "No",

      /* Locations */
      offer_from: `${offer.from?.label ?? "-"} (${offer.from?.code ?? "-"}) - ${offer.from?.country?.label ?? "-"}`,

      offer_to: `${offer.to?.label ?? "-"} (${offer.to?.code ?? "-"}) - ${offer.to?.country?.label ?? "-"}  `,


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


      /* Pricing */
      offer_adult_price: offer.price?.adult ?? "-",
      offer_children_price: offer.price?.children ?? "-",
      offer_infant_price: offer.price?.infant ?? "-",

    };
  };
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const toggleTicket = (id: string) =>
    setSelectedTickets((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  const [viewer, setViewer] = useState<{ src: string; mime?: string } | null>(
    null
  );
  const passengersData = invoice && invoice.passports?.length > 0
    ? invoice.passports
      .map(
        (p, i) =>
          `Name: ${p.fullName} |Passport number: ${p.passportNumber} |ExpirationDate: ${p.expirationDate ? format(new Date(p.expirationDate), "yyyy-MM-dd") : "-"} `
      )
      .join("\n")
    : ["No passengers"]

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


  const exportMutation = useExportInvoices();
  const handleExportToExcel = async () => {
    if (!invoice) return;

    exportMutation.mutate({
      invoiceId: invoice.invoiceId,
    });
  };

  const getErrorNodes = useCallback((error: any): React.ReactNode => {
    const data = error?.response?.data;
    const errors: unknown = data?.errors ?? data?.error ?? data?.message ?? error?.message;
    const list = Array.isArray(errors) ? errors : typeof errors === "string" ? [errors] : [];
    if (list.length === 0) return typeof errors === "string" ? errors : "An error occurred";
    return (
      <ul className="list-disc pl-5">
        {list.map((msg, idx) => (
          <li key={idx} className="text-xs">{String(msg)}</li>
        ))}
      </ul>
    );
  }, []);

  const beginEdit = useCallback((fileId: string, currentDescription: string) => {
    setEditingId(fileId);
    setEditingDescription(currentDescription || "");
    setEditingFile(null);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditingDescription("");
    setEditingFile(null);
  }, []);

  const onEditFileSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = (e.target.files && e.target.files[0]) || null;
    setEditingFile(file);
    try {
      if (editingPreviewUrl) URL.revokeObjectURL(editingPreviewUrl);
    } catch { }
    if (file && file.type?.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setEditingPreviewUrl(url);
    } else {
      setEditingPreviewUrl(null);
    }
  }, [editingPreviewUrl]);

  const saveEdit = useCallback(async (fileId: string) => {
    try {
      setEditingSubmitting(true);
      let newFileId: string | undefined = undefined;
      if (editingFile) {
        const formData = new FormData();
        formData.append("file", editingFile);
        const uploaded = await uploadSingle(formData);
        newFileId = uploaded?.id;
      }

      const payload: { description?: string; fileId?: string } = {};
      if (typeof editingDescription === "string") payload.description = editingDescription;
      if (newFileId) payload.fileId = newFileId;

      await editTicketMutation.mutateAsync({ fileId, payload });
      setSelectedTickets([])
      toast({ variant: "success", description: t("common.message.item_updated") });
      cancelEdit();
    } catch (e: any) {
      console.error(e);
      toast({ variant: "error", description: getErrorNodes(e) });
    } finally {
      setEditingSubmitting(false);
      try {
        if (editingPreviewUrl) URL.revokeObjectURL(editingPreviewUrl);
      } catch { }
      setEditingPreviewUrl(null);
    }
  }, [cancelEdit, editTicketMutation, editingDescription, editingFile, getErrorNodes, t, toast, uploadSingle, editingPreviewUrl]);

  const appFee = (invoice?.finalAmount || 0) - (invoice?.amount || 0);
  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
        <div>
          <span>{t("components.table.fields.booking_details")} #</span>
          <span className="ml-1">{invoice?.invoiceId}</span>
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
              dir="ltr"
              type="phone"
            />
            <InfoField
              label={t("components.table.fields.email")}
              value={invoice?.user?.email}
              type="email"
            />
          </div>
        </section>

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
                message={invoice?.offer?.name ?? ""}
              />
            </div>

            <div className="w-full min-w-[100px] lg:w-1/4">
              <OfferInfoCard
                title={t("components.table.fields.offer_name_ar")}
                message={invoice?.offer?.nameAr ?? ""}
              />
            </div>
          </div>
          {/* <button className="text-sm font-medium text-white p-3 rounded-md bg-primary-300 hover:bg-primary-200 mt-4 ml-4">
            {t("components.table.fields.offer_detail")}
          </button> */}
        </section>

        {/* {Array.isArray(tickets) && tickets.length > 0 && (
          <div className="mb-4 w-full space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-base font-medium text-[#1A1A1E]">
                {t("pages.invoice.tickets.existing_attachments")}
              </p>
              {!isAccountant && (
                <Link
                  href={`/${locale}/panel/bookings/${bookId}/tickets`}
                  className="text-sm font-medium text-primary-600 "
                >
                  {t("pages.invoice.tickets.add_tickets")}
                </Link>
              )}
            </div>
            <hr className="w-full bg-[#F2F4F7]" />
            <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {tickets.map((tkt, idx) => (
                <li key={`${tkt.fileId}-${idx}`} className="rounded-lg border border-gray-200 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex items-center gap-3">
                      <div className="flex-shrink-0">
                        {((tkt.file?.mimeType && tkt.file.mimeType.startsWith("image/")) ||
                          /\.(png|jpe?g|gif|webp|svg)$/i.test(tkt.file?.filePath || "")) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={tkt.file?.filePath || ""}
                            alt={tkt.file?.originalName || "ticket"}
                            className="h-12 w-12 cursor-zoom-in rounded object-cover"
                            onClick={() => setViewer({ src: tkt.file?.filePath || "", mime: tkt.file?.mimeType })}
                          />
                        ) : (
                          <Picture className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        {editingId === tkt.fileId ? (
                          <div className="space-y-2">
                            <FloatingTextArea
                              rows={3}
                              label={t("pages.invoice.tickets.description")}
                              placeholder={t("pages.invoice.tickets.add_description")}
                              value={editingDescription}
                              onChange={(e) => setEditingDescription(e.target.value)}
                            />
                            <div className="flex items-center gap-2">
                              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                {t("pages.invoice.tickets.choose_files")}
                                <input type="file" accept="image/*,application/pdf" onChange={onEditFileSelected} className="hidden" />
                              </label>
                              {editingPreviewUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={editingPreviewUrl}
                                  alt="preview"
                                  className="h-10 w-10 cursor-zoom-in rounded object-cover"
                                  onClick={() => setViewer({ src: editingPreviewUrl })}
                                />
                              ) : null}
                            </div>
                          </div>
                        ) : (
                          <>
                            {tkt.description ? (
                              <p className="text-xs text-gray-600">{tkt.description}</p>
                            ) : null}
                          </>
                        )}
                      </div>
                    </div>
                    {!isAccountant && (
                      <div className="flex items-center gap-2">
                        {editingId === tkt.fileId ? (
                          <>
                            <Button variant="ghost" onClick={cancelEdit} disabled={editingSubmitting}>
                              {t("common.buttons.cancel")}
                            </Button>
                            <Button onClick={() => saveEdit(tkt.fileId)} disabled={editingSubmitting}>
                              {editingSubmitting ? t("common.buttons.saving") : t("common.buttons.save")}
                            </Button>
                          </>
                        ) : (
                          <>

                            {((tkt.file?.mimeType && (tkt.file.mimeType.startsWith('image/') || tkt.file.mimeType.includes('pdf'))) || /(png|jpe?g|gif|webp|svg|pdf)$/i.test(tkt.file?.filePath || '')) ? (
                              <Button
                                variant="outline"
                                onClick={() => setViewer({ src: tkt.file?.filePath || '', mime: tkt.file?.mimeType })}
                                aria-label="Preview"
                                title={t("common.buttons.preview")}
                              >
                                {t("common.buttons.preview")}
                              </Button>
                            ) : null}
                            <TicketSendMenu invoiceId={bookId} ticketIds={selectedTickets} />
                            <Button variant="outline" onClick={() => beginEdit(tkt.fileId, tkt.description)}>
                              <Edit />
                            </Button>
                            <Button
                              variant="outline"
                              type="button"
                              onClick={() =>
                                removeTicketMutation.mutate(tkt.fileId, {
                                  onSuccess: async () => {
                                    toast({ variant: "success", description: t("common.message.item_removed") });
                                    await queryClient.invalidateQueries({ queryKey: ["invoice", bookId] });
                                  },
                                  onError: (e: any) => {
                                    toast({ variant: "error", description: getErrorNodes(e) });
                                  },
                                })
                              }
                              disabled={removeTicketMutation.isPending}
                            >
                              <Delete />
                            </Button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )} */}

        <>

          {selectedTickets.length > 0 && (
            <div className="mb-4 flex items-center justify-between rounded-lg border bg-gray-50 p-3">
              <span className="text-sm text-gray-700">
                {selectedTickets.length} ticket
                {selectedTickets.length > 1 ? "s" : ""} selected
              </span>

              <TicketSendMenu
                invoiceId={bookId}
                ticketIds={selectedTickets}
                setSelectedTickets={setSelectedTickets}
              />
            </div>
          )}
          <ul className="space-y-3">
            {tickets && Array.isArray(tickets) && tickets?.map((tkt, i) => {
              const checked = selectedTickets.includes(tkt.fileId);

              return (
                <li
                  key={`${tkt.fileId}-${i}`}
                  className={`rounded border p-3 ${checked ? "border-blue-400 bg-blue-50" : "border-gray-200"
                    }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    {/* LEFT SIDE */}
                    <div className="min-w-0 flex items-start gap-3">
                      {/* CHECKBOX */}
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleTicket(tkt.fileId)}
                        className="mt-1 h-4 w-4 cursor-pointer rounded border-gray-300"
                      />

                      {/* FILE PREVIEW */}
                      <div className="flex-shrink-0">
                        {((tkt.file?.mimeType &&
                          tkt.file.mimeType.startsWith("image/")) ||
                          /\.(png|jpe?g|gif|webp|svg)$/i.test(
                            tkt.file?.filePath || ""
                          )) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={tkt.file?.filePath || ""}
                            alt={tkt.file?.originalName || "ticket"}
                            className="h-12 w-12 cursor-zoom-in rounded object-cover"
                            onClick={() =>
                              setViewer({
                                src: tkt.file?.filePath || "",
                                mime: tkt.file?.mimeType,
                              })
                            }
                          />
                        ) : (
                          <Picture className="h-8 w-8 text-gray-400" />
                        )}
                      </div>

                      {/* CONTENT */}
                      <div className="min-w-0">
                        {editingId === tkt.fileId ? (
                          <div className="space-y-2">
                            <FloatingTextArea
                              rows={3}
                              label={t("pages.invoice.tickets.description")}
                              placeholder={t("pages.invoice.tickets.add_description")}
                              value={editingDescription}
                              onChange={(e) =>
                                setEditingDescription(e.target.value)
                              }
                            />

                            <div className="flex items-center gap-2">
                              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                {t("pages.invoice.tickets.choose_files")}
                                <input
                                  type="file"
                                  accept="image/*,application/pdf"
                                  onChange={onEditFileSelected}
                                  className="hidden"
                                />
                              </label>

                              {editingPreviewUrl &&
                                (editingFile?.type?.startsWith("image/") ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={editingPreviewUrl}
                                    alt="preview"
                                    className="h-10 w-10 cursor-zoom-in rounded object-cover"
                                    onClick={() =>
                                      setViewer({
                                        src: editingPreviewUrl,
                                        mime: editingFile?.type,
                                      })
                                    }
                                  />
                                ) : editingFile?.type?.includes("pdf") ? (
                                  <button
                                    type="button"
                                    className="flex h-8 items-center justify-center rounded border px-2 text-xs"
                                    onClick={() =>
                                      setViewer({
                                        src: editingPreviewUrl,
                                        mime: editingFile?.type,
                                      })
                                    }
                                  >
                                    Preview
                                  </button>
                                ) : null)}
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="truncate text-sm font-medium text-gray-800">
                              {tkt.file?.originalName || `Ticket ${i + 1}`}
                            </p>
                            {tkt.description && (
                              <div className="text-xs text-gray-600">
                                {tkt.description}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* RIGHT SIDE ACTIONS */}
                    <div className="flex items-center gap-2">
                      {/* sent with email / whatsapp */}
                      {tkt?.isSentWithEmail ?
                        (<span className="p-2 rounded-xl bg-primary-200/50 text-primary-400 font-normal text-sm">
                          {tkt?.isSentWithEmail ? 'Sent with email' : ""}
                        </span>
                        ) : null}
                      {tkt?.isSentWithWhatsapp ?
                        <span className="p-2 rounded-xl bg-primary-200/50 text-primary-400 font-normal text-sm">
                          {tkt?.isSentWithWhatsapp ? 'Sent with whatsapp' : ""}
                        </span>
                        : null}
                      {editingId === tkt.fileId ? (
                        <>
                          <Button
                            variant="ghost"
                            onClick={cancelEdit}
                            disabled={editingSubmitting}
                          >
                            {t("common.buttons.cancel")}
                          </Button>
                          <Button
                            onClick={() => saveEdit(tkt.fileId)}
                            disabled={editingSubmitting}
                          >
                            {editingSubmitting
                              ? t("common.buttons.saving")
                              : t("common.buttons.save")}
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="outline"
                            onClick={() =>
                              setViewer({
                                src: tkt.file?.filePath || "",
                                mime: tkt.file?.mimeType,
                              })
                            }
                          >
                            {t("common.buttons.preview")}
                          </Button>

                          <Button
                            variant="outline"
                            onClick={() =>
                              beginEdit(tkt.fileId, tkt.description)
                            }
                          >
                            <Edit />
                          </Button>

                          <Button
                            variant="outline"
                            onClick={() =>
                              removeTicketMutation.mutate(tkt.fileId, {
                                onError: (e: any) =>
                                  toast({
                                    variant: "error",
                                    description: getErrorNodes(e),
                                  }),
                              })
                            }
                            disabled={removeTicketMutation.isPending}
                          >
                            <Delete />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

        </>
      </div>
      {!isAccountant && (
        <Link
          href={`/${locale}/panel/bookings/${bookId}/tickets`}
          className="text-sm font-medium text-white p-3 rounded-md bg-primary-300 hover:bg-primary-200 mt-4 ml-4"
        >
          {t("pages.invoice.tickets.add_tickets")}
        </Link>
      )}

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
