"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { Header } from "@/components/common/header";
import { Button } from "@/components/common/button";
import { FloatingTextArea } from "@/components/common/floatingTextArea";
import { AttachFile, Delete, Picture } from "@/components/icons";

type PageProps = {
    params: { locale: string; invoiceId: string };
};

type LocalTicket = {
    id: string;
    file?: File;
    previewUrl?: string;
    description: string;
};

export default function InvoiceTicketsUploadPage({ params: { locale, invoiceId } }: PageProps) {
    const t = useTranslations("translations");
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const [tickets, setTickets] = useState<LocalTicket[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const handlePickFiles = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    const onFilesSelected = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const newItems: LocalTicket[] = files.map((file) => ({
            id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
            file,
            previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
            description: "",
        }));
        setTickets((prev) => [...prev, ...newItems]);
        // reset input value to allow re-adding same file if needed
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, []);

    const handleRemove = useCallback((id: string) => {
        setTickets((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const updateDescription = useCallback((id: string, value: string) => {
        setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, description: value } : t)));
    }, []);

    const canSubmit = useMemo(() => tickets.length > 0, [tickets.length]);

    const handleSubmitUIOnly = useCallback(async () => {
        // UI-only: no API. Simulate a short delay and navigate back to invoice details
        setSubmitting(true);
        setTimeout(() => {
            setSubmitting(false);
            router.push(`/${locale}/panel/invoices/${invoiceId}`);
        }, 600);
    }, [invoiceId, locale, router]);

    return (
        <div className="flex flex-col">
            <Header title={`${t("pages.invoice.title")} • ${t("components.table.fields.invoiceID")}: ${invoiceId}`} locale={locale}
                backLink={`/${locale}/panel/invoices/${invoiceId}`}
                type="back"
            />

            <div className="w-full px-6 py-6">
                <div className="mb-6 flex items-center justify-between">
                    <div className="text-lg font-semibold">Upload tickets and descriptions</div>

                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <div className="text-sm font-medium text-gray-700">Attach files</div>
                            <div className="text-xs text-gray-500">PNG, JPG, JPEG, PDF • Max size: 2MB each</div>
                        </div>
                        <Button type="button" variant="outline" onClick={handlePickFiles}>
                            <AttachFile className="mr-2 inline" /> Choose files
                        </Button>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*,application/pdf"
                            className="hidden"
                            onChange={onFilesSelected}
                        />
                    </div>

                    {tickets.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
                            <Picture className="mb-2 h-8 w-8" />
                            <div className="text-sm">No tickets added yet</div>
                            <div className="text-xs">Use the button above to select one or more files</div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tickets.map((item, idx) => (
                                <div key={item.id} className="rounded-lg border border-gray-200 p-4">
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {item.previewUrl ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={item.previewUrl} alt={item.file?.name || "ticket"} className="h-12 w-12 rounded object-cover" />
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
                                            <Delete className="mr-1 inline h-4 w-4" /> Remove
                                        </button>
                                    </div>

                                    <FloatingTextArea
                                        rows={3}
                                        label="Description"
                                        placeholder="Add a short description for this ticket"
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
                        <Button onClick={handleSubmitUIOnly} disabled={!canSubmit || submitting}>
                            {submitting ? t("common.buttons.uploading") : t("common.buttons.save")}
                        </Button>
                    </div>


                </div>
            </div>
        </div>
    );
}


