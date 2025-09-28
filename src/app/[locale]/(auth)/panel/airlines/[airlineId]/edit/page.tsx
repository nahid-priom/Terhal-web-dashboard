"use client";

import { use, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import AirlinesApi, { type IAirline } from "@/apis/airlines";
import axiosInstance from "@/libs/axiosInstance";
import { extractData } from "@/utils/apiUtils";
import { Header } from "@/components/common/header";
import { Button } from "@/components/common/button";
import { Label } from "@/components/common/label";
import { FloatingInput } from "@/components/common/floatingInput";
import { Camera } from "@/components/icons";
import { useFileUpload } from "@/components/hooks/files/useUpload";
import { useUpdateAirline, useUpdateAirlineLogo } from "@/components/hooks/airlines/useAirlines";
import { toast } from "@/components/hooks/common/use-toast";

interface PageProps {
    params: Promise<{ locale: string; airlineId: string }>;
}

const MAX_FILE_SIZE_MB = 2;

export default function EditAirlineLogoPage(props: PageProps) {
    const { locale, airlineId } = use(props.params);
    const t = useTranslations("translations");
    const router = useRouter();

    const api = new AirlinesApi(axiosInstance);
    const { data } = useQuery<IAirline>({
        queryKey: ["airline", airlineId],
        queryFn: async () => {
            const resp = await api.getDetail(airlineId);
            return extractData<IAirline>(resp);
        },
        staleTime: 0,
        retry: 2,
    });

    const { uploadSingle } = useFileUpload();
    const updateLogo = useUpdateAirlineLogo();
    const updateAirline = useUpdateAirline();

    const [nameEn, setNameEn] = useState<string>("");
    const [nameAr, setNameAr] = useState<string>("");

    useEffect(() => {
        if (data) {
            setNameEn(data.name || "");
            setNameAr(data.nameAr || "");
        }
    }, [data]);

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        if (!e.target.files?.[0]) return;
        const file = e.target.files[0];
        const sizeMb = file.size / (1024 * 1024);
        if (sizeMb > MAX_FILE_SIZE_MB) {
            toast({ variant: "error", description: t("validationMessages.fileSizeExceeds") });
            return;
        }

        // Show quick local preview by navigating after upload succeeds
        const formData = new FormData();
        formData.append("file", file);

        const uploaded = await uploadSingle(formData);
        if (!uploaded?.id) return;

        const logoForm = new FormData();
        // Backend expects multipart for logo update. Use fileId for server-side linking.
        logoForm.append("fileId", uploaded.id);

        await updateLogo.mutateAsync({ id: airlineId, formData: logoForm });
    }

    function handleCancel() {
        router.push(`/${locale}/panel/airlines/${airlineId}`);
    }

    async function handleSave() {
        try {
            await updateAirline.mutateAsync({ id: airlineId, data: { name: nameEn, nameAr } });
            router.push(`/${locale}/panel/airlines/${airlineId}`);
        } catch (error: any) {
            const description = error?.response?.data?.message || error?.message || "Failed to update airline.";
            toast({ variant: "error", description });
        }
    }

    return (
        <div className="w-full">
            <Header title={t("pages.airlines.edit_airline")} locale={locale} type="back" backLink={`/${locale}/panel/airlines/${airlineId}`} />

            <div className="w-full bg-white px-6 py-[28px]">
                <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
                    <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
                        <div>{t("components.table.fields.airline_details")}</div>
                        <div className="flex gap-3">
                            <Button variant="outline" type="button" onClick={handleCancel}>
                                {t("common.buttons.cancel")}
                            </Button>
                            <Button type="button" onClick={handleSave} disabled={updateLogo.isPending || updateAirline.isPending}>
                                {updateLogo.isPending || updateAirline.isPending ? t("common.buttons.saving") : t("common.buttons.save")}
                            </Button>
                        </div>
                    </div>

                    <div className="mt-6 w-full lg:w-1/2">
                        <div className="relative mb-6 h-[150px] w-[150px] rounded-full border border-[#E7E7E7] bg-gray-200">
                            {data?.avatar || data?.logo ? (
                                <Image
                                    src={(data?.avatar as any) || (data?.logo as any)}
                                    alt={data?.name || "airline logo"}
                                    layout="fill"
                                    objectFit="cover"
                                    className="rounded-full"
                                />
                            ) : (
                                <div className="flex size-full items-center justify-center text-sm text-gray-500">
                                    {t("common.buttons.click_to_upload_icon")}
                                </div>
                            )}

                            <input
                                onChange={handleFileChange}
                                type="file"
                                name="file-upload-airline-logo"
                                hidden
                                id="airline-logo"
                                className="hidden"
                                accept="image/png, image/jpeg, image/jpg, image/svg+xml, image/webp, image/gif"
                            />
                            <Label className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-1 rtl:left-1" htmlFor="airline-logo">
                                <Camera />
                            </Label>
                        </div>

                        <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                <line x1="12" y1="9" x2="12" y2="13"></line>
                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                            </svg>
                            {t("validationMessages.formats")}
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <FloatingInput
                                label={t("components.table.fields.name_en")}
                                placeholder=" "
                                value={nameEn}
                                onChange={(e) => setNameEn(e.target.value)}
                                locale={locale}
                            />
                            <FloatingInput
                                label={t("components.table.fields.name_ar")}
                                placeholder=" "
                                value={nameAr}
                                onChange={(e) => setNameAr(e.target.value)}
                                locale={locale}
                            />
                        </div>


                    </div>
                </div>
            </div>
        </div>
    );
}


