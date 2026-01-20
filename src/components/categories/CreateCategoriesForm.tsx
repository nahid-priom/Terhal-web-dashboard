"use client";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

import { FloatingInput } from "@/components/common/floatingInput";
import { useToast } from "@/components/hooks/common/use-toast";
import { useFileUpload } from "@/components/hooks/files/useUpload";

import { Button } from "../common/button";
import { Label } from "../common/label";
import { Camera } from "../icons";
import { useCreateCategory } from "@/components/hooks/categories/useCreateCategory";
import CreateCategorySchema from "@/validations/CreateCategorySchema";

interface CreateCategoriesFormProps {
    locale: string;
}

export default function CreateCategoriesForm({
    locale,
}: CreateCategoriesFormProps) {
    const createCategory = useCreateCategory();
    const router = useRouter();
    const { toast } = useToast();

    const [icon, setIcon] = useState("");
    const [iconImage, setIconImage] = useState("");

    const [isUploading, setIsUploading] = useState(false);
    const t = useTranslations("translations");
    const { uploadSingle } = useFileUpload();

    const MAX_FILE_SIZE_MB = 2;

    const uploadFile = async (
        e: React.ChangeEvent<HTMLInputElement>,
        setImageCallback: (imageUrl: string) => void,
        setPathCallback: (path: string) => void
    ) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            const fileSizeMB = file.size / (1024 * 1024);
            if (fileSizeMB > MAX_FILE_SIZE_MB) {
                toast({
                    variant: "error",
                    description: "File size exceeds 2MB. Please upload a smaller file."
                });
                return;
            }
            try {
                setIsUploading(true);
                const formData = new FormData();
                formData.append("file", file);
                setImageCallback(URL.createObjectURL(file));
                const uploadResp = await uploadSingle(formData);
                setPathCallback(uploadResp!.id);
            } catch (error) {
                console.error(error);
            } finally {
                setIsUploading(false);
            }
        }
    };

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(CreateCategorySchema(t)),
        mode: "onSubmit", // Only validate on submit
    });




    const onSubmit = async (formValues: any) => {
        console.log(formValues);
        const dataToSend = {
            ...formValues,
            icon
        }


        try {
            if (iconImage) {
                await createCategory.mutateAsync(dataToSend);
                router.push(`/${locale}/panel/categories`);
            }
        } catch (error: any) {
            console.log(error);
            toast({
                variant: "error",
                description: error?.response?.data?.message,
            });
        }
    };

    return (
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
            <form
                action=""
                className="w-full space-y-4 p-6"
                onSubmit={handleSubmit(onSubmit)}
            >
                <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
                    <div>{t("pages.categories.add_category")}</div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => router.push(`/${locale}/panel/categories`)}
                            type="button"
                        >
                            {t("common.buttons.cancel")}
                        </Button>
                        <Button type="submit" disabled={isUploading || !icon || createCategory.isPending}>
                            {createCategory.isPending ? t("common.buttons.creating") : t("common.buttons.create")}
                        </Button>
                    </div>
                </div>
                <div className="w-full lg:w-1/2">

                    {/* Banner Upload */}
                    <div className="relative mb-6 h-[150px] w-[150px] rounded-full border border-[#E7E7E7] bg-gray-200">
                        {iconImage ? (
                            <Image
                                src={iconImage}
                                alt="category upload"
                                layout="fill"
                                objectFit="cover"
                                className="rounded-full"
                            />
                        ) : (
                            <div className="flex size-full items-center text-sm justify-center text-gray-500">
                                {t("common.buttons.click_to_upload_icon")}
                            </div>
                        )}
                        <input
                            onChange={(e) => uploadFile(e, setIconImage, setIcon)}
                            type="file"
                            name="file-upload-category"
                            hidden
                            id="category-image"
                            className="hidden"
                            accept="image/png, image/jpeg, image/jpg, image/svg+xml, image/webp, image/gif"
                        />
                        <Label
                            className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-2 rtl:left-2"
                            htmlFor="category-image"
                        >
                            <Camera />
                        </Label>
                    </div>
                    <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                        <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                            <line x1="12" y1="9" x2="12" y2="13"></line>
                            <line x1="12" y1="17" x2="12.01" y2="17"></line>
                        </svg>
                        {t('validationMessages.formats')}
                    </div>

                    <div className="mb-4">
                        <FloatingInput
                            label={t("components.table.fields.name_ar")}
                            error={errors?.nameAr?.message}
                            {...register("nameAr")}
                            type="text"
                            locale={locale}
                        />
                    </div>

                    <div className="mb-4">
                        <FloatingInput
                            label={t("components.table.fields.name_en")}
                            error={errors?.nameEn?.message}
                            {...register("nameEn")}
                            className="rtl:font-english-medium"
                        />
                    </div>

                </div>
            </form>
        </div>
    );
}
