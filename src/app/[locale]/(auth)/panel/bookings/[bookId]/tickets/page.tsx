"use client";

import React, { useCallback, useMemo, useRef, useState, use } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { Header } from "@/components/common/header";
import { Button } from "@/components/common/button";
import { FloatingTextArea } from "@/components/common/floatingTextArea";
import { AttachFile, Delete, Edit, Picture } from "@/components/icons";
import { useFileUpload } from "@/components/hooks/files/useUpload";
import { useAppendInvoiceTickets, useEditInvoiceTicket, useInvoiceTickets, useRemoveInvoiceTicket } from "@/components/hooks/payments/useInvoiceTickets";
import { useToast } from "@/components/hooks/common/use-toast";
import { Spinner } from "@/components/common/loading";
import { Dialog, DialogContent, DialogPortal } from "@/components/common/dialog";
import TicketSendMenu from "./TicketSendMenu";
import { shortenId } from "@/utils/Helpers";
import { useInvoice } from "@/components/hooks/payments/useInvoice";

type PageProps = {
    params: Promise<{ locale: string; bookId: string }>;
};

type LocalTicket = {
    id: string;
    file?: File;
    previewUrl?: string;
    description: string;

    uploading?: boolean;
    abortController?: AbortController;
};


export default function InvoiceTicketsUploadPage(props: PageProps) {
    const params = use(props.params);

    const {
        locale,
        bookId
    } = params;

    const t = useTranslations("translations");
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const isAccountant = typeof window !== 'undefined' && localStorage.getItem('role') === 'accountant';

    if (isAccountant) {
        // Redirect accountants away from tickets page
        router.replace(`/${locale}/panel/bookings/${bookId}`);
        return null;
    }

    const [tickets, setTickets] = useState<LocalTicket[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingDescription, setEditingDescription] = useState("");
    const [editingFile, setEditingFile] = useState<File | null>(null);
    const [editingSubmitting, setEditingSubmitting] = useState(false);
    const [editingPreviewUrl, setEditingPreviewUrl] = useState<string | null>(null);
    const [viewer, setViewer] = useState<{ src: string; mime?: string } | null>(null);

    const { toast } = useToast();
    const { uploadSingle } = useFileUpload();
    const { data: invoice } = useInvoice(bookId);
    const { data: existingTickets, isLoading: loadingExisting } = useInvoiceTickets(bookId);
    const removeTicketMutation = useRemoveInvoiceTicket(bookId);
    const editTicketMutation = useEditInvoiceTicket(bookId);
    const appendTicketsMutation = useAppendInvoiceTickets(bookId);
    const existingTicketsArray = Array.isArray(existingTickets) ? existingTickets : [];

    const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
    const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
    const toggleTicket = (id: string) =>
        setSelectedTickets((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );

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

    const handlePickFiles = useCallback(() => {
        fileInputRef.current?.click();
    }, []);
    const mergedTickets: {
        id?: string;
        fileId?: string;
        description?: string;
        url?: string;
        isExisting: boolean;
        file?: File;
        previewUrl?: string;
    }[] = useMemo(() => {
        const existing = existingTicketsArray.map((t) => ({
            id: t.id,
            fileId: t.fileId,
            description: t.description,
            url: t.file?.filePath,
            isExisting: true
        }));

        const local = tickets.map((t) => ({
            id: t.id,
            file: t.file,
            previewUrl: t.previewUrl,
            description: t.description,
            isExisting: false
        }));

        return [...existing, ...local];
    }, [existingTicketsArray, tickets]);

    const onFilesSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const oversizedFiles = files.filter((f) => f.size > MAX_FILE_SIZE_BYTES);
        if (oversizedFiles.length > 0) {
            toast({ variant: "error", description: t("validationMessages.fileSizeExceeds") });
        }
        const allowedFiles = files.filter((f) => f.size <= MAX_FILE_SIZE_BYTES);
        if (allowedFiles.length === 0) {
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }
        const newItems: LocalTicket[] = allowedFiles.map((file) => ({
            id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
            file,
            previewUrl: (file.type?.startsWith("image/") || file.type?.includes("pdf")) ? URL.createObjectURL(file) : undefined,
            description: "",
        }));
        setTickets((prev) => [...prev, ...newItems]);
        // reset input value to allow re-adding same file if needed
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, []);

    const handleRemove = useCallback((id: string) => {
        setTickets((prev) => {
            const toRemove = prev.find((t) => t.id === id);
            try {
                toRemove?.abortController?.abort();
                setSubmitting(false)
                if (toRemove?.previewUrl) URL.revokeObjectURL(toRemove.previewUrl);
            } catch { }
            return prev.filter((t) => t.id !== id);
        });
    }, []);

    const updateDescription = useCallback((id: string, value: string) => {
        setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, description: value } : t)));
    }, []);

    const canSubmit = useMemo(() => tickets.length > 0, [tickets.length]);
    const handleSubmit = useCallback(async () => {
        if (!canSubmit) return;

        let submissionCancelled = false;

        try {
            setSubmitting(true);

            const uploaded: { fileId: string; description: string }[] = [];

            for (const item of mergedTickets) {
                if (submissionCancelled) break;

                const controller = new AbortController();

                setTickets(prev =>
                    prev.map(t =>
                        t.id === item.id
                            ? { ...t, abortController: controller, uploading: true }
                            : t
                    )
                );

                try {
                    // EXISTING FILE
                    if (item.isExisting && item.fileId) {
                        uploaded.push({
                            fileId: item.fileId,
                            description: item.description || "",
                        });
                        continue;
                    }

                    // NEW FILE
                    if (!item.isExisting && item.file) {
                        const formData = new FormData();
                        formData.append("file", item.file);

                        const res = await uploadSingle(formData, {
                            signal: controller.signal,
                        });

                        if (res?.id) {
                            uploaded.push({
                                fileId: res.id,
                                description: item.description || "",
                            });
                        }
                    }
                } catch (e: any) {
                    if (
                        e?.name === "CanceledError" ||
                        e?.name === "AbortError"
                    ) {
                        submissionCancelled = true;
                        break;
                    }

                    throw e;
                } finally {
                    setTickets(prev =>
                        prev.map(t =>
                            t.id === item.id
                                ? { ...t, uploading: false, abortController: undefined }
                                : t
                        )
                    );
                }
            }

            // 🚫 STOP EVERYTHING IF CANCELLED
            if (submissionCancelled) return;

            if (uploaded.length === 0) {
                toast({ variant: "error", description: "No valid tickets" });
                return;
            }

            await appendTicketsMutation.mutateAsync(uploaded);

            router.push(`/${locale}/panel/bookings/${bookId}`);
        } catch (e: any) {
            toast({ variant: "error", description: getErrorNodes(e) });
        } finally {
            setSubmitting(false);
        }
    }, [
        mergedTickets,
        appendTicketsMutation,
        canSubmit,
        getErrorNodes,
        bookId,
        locale,
        router,
        toast,
        uploadSingle,
    ]);



    const beginEdit = useCallback((fileId: string, currentDescription: string) => {
        setEditingId(fileId);
        setEditingDescription(currentDescription || "");
        setEditingFile(null);
    }, []);

    const cancelEdit = useCallback(() => {
        setEditingId(null);
        setEditingDescription("");
        setEditingFile(null);
        try {
            if (editingPreviewUrl) URL.revokeObjectURL(editingPreviewUrl);
        } catch { }
        setEditingPreviewUrl(null);
    }, [editingPreviewUrl]);

    const onEditFileSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = (e.target.files && e.target.files[0]) || null;
        if (file && file.size > MAX_FILE_SIZE_BYTES) {
            toast({ variant: "error", description: t("validationMessages.fileSizeExceeds") });
            setEditingFile(null);
            try {
                if (editingPreviewUrl) URL.revokeObjectURL(editingPreviewUrl);
            } catch { }
            setEditingPreviewUrl(null);
            e.currentTarget.value = "";
            return;
        }
        setEditingFile(file);
        try {
            if (editingPreviewUrl) URL.revokeObjectURL(editingPreviewUrl);
        } catch { }
        if (file && (file.type?.startsWith("image/") || file.type?.includes("pdf"))) {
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
            console.log({ editingFile })
            if (editingFile) {
                const formData = new FormData();
                formData.append("file", editingFile);
                const uploaded = await uploadSingle(formData);
                newFileId = uploaded?.id;
                console.log({ uploaded })
            }

            const payload: { description?: string; fileId?: string } = {};
            if (typeof editingDescription === "string") payload.description = editingDescription;
            if (newFileId) payload.fileId = newFileId;
            console.log({ fileId, payload })
            await editTicketMutation.mutateAsync({ fileId, payload });
            toast({ variant: "success", description: t("common.message.item_updated") });
            cancelEdit();
        } catch (e: any) {
            console.error(e);
            toast({ variant: "error", description: getErrorNodes(e) });
        } finally {
            setEditingSubmitting(false);
        }
    }, [cancelEdit, editTicketMutation, editingDescription, editingFile, getErrorNodes, toast, t, uploadSingle]);

    return (
        <div className="flex flex-col">
            <Header title={`${t("pages.bookings.title")} • ${t("components.table.fields.bookingID")}: ${invoice?.invoiceId}`} locale={locale}
                backLink={`/${locale}/panel/bookings/${bookId}`}
                type="back"
            />
            <div className="w-full px-6 py-6">
                <div className="mb-6 flex items-center justify-between">
                    <div className="text-lg font-semibold">{t("pages.invoice.tickets.title")}</div>

                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <div className="text-sm font-medium text-gray-700">{t("pages.invoice.tickets.attach_files")}</div>
                            <div className="text-xs text-gray-500">{t("pages.invoice.tickets.max_size")}</div>
                        </div>
                        <Button type="button" variant="outline" onClick={handlePickFiles}>
                            <AttachFile className="mr-2 inline" /> {t("pages.invoice.tickets.choose_files")}
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="application/pdf"
                            className="hidden"
                            onChange={onFilesSelected}
                        />
                    </div>

                    {tickets?.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
                            <Picture className="mb-2 h-8 w-8" />
                            <div className="text-sm">{t("pages.invoice.tickets.no_tickets_added_yet")}</div>
                            <div className="text-xs">{t("pages.invoice.tickets.use_the_button_above_to_select_one_or_more_files")}</div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tickets?.map((item, idx) => (
                                <div key={item.id} className="rounded-lg border border-gray-200 p-4">
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {item.file?.type?.startsWith("image/") && item.previewUrl ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                (<img
                                                    src={item.previewUrl}
                                                    alt={item.file?.name || "ticket"}
                                                    className="h-12 w-12 cursor-zoom-in rounded object-cover"
                                                    onClick={() => setViewer({ src: item.previewUrl!, mime: item.file?.type })}
                                                />)
                                            ) : item.file?.type?.includes("pdf") && item.previewUrl ? (
                                                <button
                                                    type="button"
                                                    className="flex h-12 w-12 items-center justify-center rounded border border-gray-300 bg-gray-50 text-xs font-semibold text-red-600"
                                                    onClick={() => setViewer({ src: item.previewUrl!, mime: item.file?.type })}
                                                    title={item.file?.name || "PDF"}
                                                >
                                                    PDF
                                                </button>
                                            ) : (
                                                <Picture className="h-8 w-8 text-gray-400" />
                                            )}
                                            <div>
                                                <div className="text-sm font-medium">{item.file?.name || `Ticket ${idx + 1}`}</div>
                                                {item.file && (
                                                    <div className="text-xs text-gray-500">{Math.round(item.file.size / 1024)} KB</div>
                                                )}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemove(item.id)}
                                            className="rounded-md border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                                        >
                                            <Delete />
                                        </button>
                                    </div>

                                    <FloatingTextArea
                                        rows={3}
                                        label={t("pages.invoice.tickets.description")}
                                        placeholder={t("pages.invoice.tickets.add_description")}
                                        value={item.description}
                                        onChange={(e) => updateDescription(item.id, e.target.value)}
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-6 flex items-center justify-end gap-3">
                        <Button variant="outline" onClick={() => router.back()}>
                            {t("common.buttons.cancel")}
                        </Button>
                        <Button onClick={handleSubmit} disabled={!canSubmit || submitting}>
                            {submitting ? t("common.buttons.uploading") : t("common.buttons.save")}
                        </Button>
                    </div>


                </div>
            </div>
            {/* Existing tickets list */}
            <div className="w-full px-6 pb-10">
                <div className="mb-3 text-base font-semibold">{t("pages.invoice.tickets.existing_attachments")}</div>
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                    {loadingExisting ? (
                        <div className="text-sm text-gray-500">
                            <Spinner />
                        </div>
                    ) : existingTicketsArray.length === 0 ? (
                        <div className="text-sm text-gray-500">{t("pages.invoice.tickets.no_tickets_found")}</div>
                    ) : (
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
                                    />
                                </div>
                            )}
                            <ul className="space-y-3">
                                {existingTicketsArray.map((tkt, i) => {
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

                    )}
                </div>
            </div>
            {/* Lightbox Viewer */}
            <Dialog open={!!viewer} onOpenChange={(open) => !open && setViewer(null)}>
                <DialogPortal>
                    <DialogContent className="max-w-full bg-white">
                        {viewer && (
                            <div className="flex items-center justify-center">
                                {viewer.mime?.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/i.test(viewer.src) ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={viewer.src} alt="ticket" className="max-h-[80vh] w-auto" />
                                ) : (viewer.mime?.includes('pdf') || /\.pdf$/i.test(viewer.src)) ? (
                                    <iframe src={viewer.src} className="h-[80vh] w-[90vw]" />
                                ) : null}
                            </div>
                        )}
                    </DialogContent>
                </DialogPortal>
            </Dialog>
        </div>
    );
}


