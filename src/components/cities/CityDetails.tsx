"use client";
import { useTranslations } from "next-intl";
import Link from "next/link";
import React, { useEffect } from "react";


import { Button } from "@/components/common/button";
import { useCitiesVisibility, useCity, useUpdateCity } from "@/components/hooks/cities";
import { Switch } from "@/components/common/switch";
import { Edit } from "../icons";
import AgencyInfoCard from "../agencies/AgencyInfoCard";

interface CityDetailsProps {
    locale: string;
    cityId: string;
}

export default function CityDetails({ locale, cityId }: CityDetailsProps) {
    const t = useTranslations("translations");
    const { data, } = useCity(cityId);
    const { toggleCity } = useCitiesVisibility();

    const city = data?.data;

    return (
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
            <div className="flex items-center justify-between border-b border-[#F2F4F7] px-6 py-3">
                <div className="text-lg font-semibold">{city?.label} / {city?.labelAr}</div>
                <div className="flex items-center gap-3">
                    <Link href={`/${locale}/panel/cities/${cityId}/edit`}>
                        <Button variant="outline">
                            <Edit />
                            {t("common.buttons.edit")}</Button>
                    </Link>

                    <Button variant="outline">
                        {city?.isVisible ? t("common.buttons.active") : t("common.buttons.deactive")}
                        <Switch
                            checked={Boolean(city?.isVisible)}
                            onCheckedChange={(checked) => {
                                toggleCity.mutate({
                                    id: cityId,
                                    isVisible: checked,
                                });
                            }}
                            disabled={toggleCity.isPending}
                        />
                    </Button>
                </div>
            </div>

            <div className="px-6 pb-6 pt-8">

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <AgencyInfoCard
                            title={t("components.table.fields.name_en")}
                            message={city?.label ?? ""}
                        />
                    </div>
                    <div>
                        <AgencyInfoCard
                            title={t("components.table.fields.name_ar")}
                            message={city?.labelAr ?? ""}
                        />
                    </div>
                    <div>
                        <AgencyInfoCard
                            title={t("components.table.fields.code")}
                            message={city?.code ?? ""}
                        />
                    </div>
                    <div>
                        <AgencyInfoCard
                            title={t("components.table.fields.country")}
                            message={locale === "ar" ? city?.country.labelAr : city?.country.label ?? ""}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}


