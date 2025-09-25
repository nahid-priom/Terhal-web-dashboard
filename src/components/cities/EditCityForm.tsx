"use client";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";

import { FloatingInput } from "@/components/common/floatingInput";
import { Button } from "@/components/common/button";
import { useCity, useUpdateCity } from "@/components/hooks/cities";
import type { ICreateCityPayload } from "@/apis/cities";
import { useToast } from "@/components/hooks/common/use-toast";
import { useCountriesList } from "@/components/hooks/countries/useCountries";
import { Form } from "@/components/common/form";
import SelectOption from "@/components/common/selectOption";

interface EditCityFormProps {
    locale: string;
    cityId: string;
}

export default function EditCityForm({ locale, cityId }: EditCityFormProps) {
    const t = useTranslations("translations");
    const router = useRouter();
    const { toast } = useToast();
    const { data: cityResp } = useCity(cityId);
    const { updateCity } = useUpdateCity();
    const { data: countries = [] } = useCountriesList();

    const form = useForm<ICreateCityPayload>({
        mode: "onSubmit",
        defaultValues: { label: "", labelAr: "", country: "", code: "" },
    });

    useEffect(() => {
        if (cityResp?.data) {
            const c = cityResp.data;
            form.reset({ label: c.label, labelAr: c.labelAr, country: c.country?.id || "", code: c.code });
        }
    }, [cityResp, form]);

    const onSubmit = async (data: ICreateCityPayload) => {
        try {
            await updateCity.mutateAsync({ id: cityId, data });
            router.push(`/${locale}/panel/cities/${cityId}`);
        } catch (error: any) {
            toast({ variant: "error", description: error?.response?.data?.message || "Failed" });
        }
    };

    return (
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
            <Form {...form}>
                <form className="w-full space-y-4 p-6" onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
                        <div>{t("pages.cities.edit_city")}</div>
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={() => router.push(`/${locale}/panel/cities/${cityId}`)} type="button">
                                {t("common.buttons.cancel")}
                            </Button>
                            <Button type="submit">
                                {t("common.buttons.save")}
                            </Button>
                        </div>
                    </div>

                    <div className="w-full lg:w-1/2">
                        <div className="mb-4">
                            <FloatingInput label={t("components.table.fields.name_en")} error={(form.formState.errors as any)?.label?.message as any} {...form.register("label", { required: t("validationMessages.isRequired") })} type="text" locale={locale} />
                        </div>
                        <div className="mb-4">
                            <FloatingInput label={t("components.table.fields.name_ar")} error={(form.formState.errors as any)?.labelAr?.message as any} {...form.register("labelAr", { required: t("validationMessages.isRequired") })} type="text" locale={locale} />
                        </div>
                        <div className="mb-4">
                            <FloatingInput label={t("components.table.fields.code")} error={(form.formState.errors as any)?.code?.message as any} {...form.register("code", { required: t("validationMessages.isRequired") })} type="text" locale={locale} />
                        </div>
                        <div className="mb-4">
                            <SelectOption
                                form={form}
                                name="country"
                                label={t("components.table.fields.country")}
                                options={countries}
                                displayValue={(c: any) => (locale === 'ar' ? c.labelAr : c.label)}
                                valueKey="id"
                                searchKey={locale === 'ar' ? 'labelAr' : 'label'}
                                placeholder={t("common.buttons.select_option")}
                                searchable
                                rules={{ required: t("validationMessages.isRequired") }}
                            />
                        </div>
                    </div>
                </form>
            </Form>
        </div>
    );
}


