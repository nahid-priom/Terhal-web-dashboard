"use client";
import { useTranslations } from "next-intl";
import React, { useCallback, useState } from "react";

import { useInvoice } from "@/components/hooks/payments/useInvoice";
import { useTransactions } from "@/components/hooks/payments/useTransactions";
import { useEditInvoiceTicket, useInvoiceTickets, useRemoveInvoiceTicket } from "@/components/hooks/payments/useInvoiceTickets";
import Link from "next/link";
import { Edit, Delete, Picture } from "@/components/icons";
import { Button } from "@/components/common/button";
import { FloatingTextArea } from "@/components/common/floatingTextArea";
import { useFileUpload } from "@/components/hooks/files/useUpload";
import { useToast } from "@/components/hooks/common/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { dateWithMonthFormatterLocale } from "@/utils/locale-date";
import { Dialog, DialogContent, DialogPortal } from "@/components/common/dialog";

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
  const t = useTranslations("translations");
  const isAccountant = typeof window !== 'undefined' && localStorage.getItem('role') === 'accountant';
  const { data: invoice } = useInvoice(invoiceId);
  const { data: transactions } = useTransactions(invoiceId);
  const { data: tickets } = useInvoiceTickets(invoiceId);
  const editTicketMutation = useEditInvoiceTicket(invoiceId);
  const removeTicketMutation = useRemoveInvoiceTicket(invoiceId);
  const { uploadSingle } = useFileUpload();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDescription, setEditingDescription] = useState("");
  const [editingFile, setEditingFile] = useState<File | null>(null);
  const [editingSubmitting, setEditingSubmitting] = useState(false);
  const [editingPreviewUrl, setEditingPreviewUrl] = useState<string | null>(null);
  const [viewerSrc, setViewerSrc] = useState<string | null>(null);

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

  // const { bg, text } = getStatusStyles(invoice?.status);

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

        {Array.isArray(tickets) && tickets.length > 0 && (
          <div className="mb-4 w-full space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-base font-medium text-[#1A1A1E]">
                {t("pages.invoice.tickets.existing_tickets")}
              </p>
              {!isAccountant && (
                <Link
                  href={`/${locale}/panel/invoices/${invoiceId}/tickets`}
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
                            onClick={() => setViewerSrc(tkt.file?.filePath || "")}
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
                                  onClick={() => setViewerSrc(editingPreviewUrl)}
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
                                    await queryClient.invalidateQueries({ queryKey: ["invoice", invoiceId] });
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
        )}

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
