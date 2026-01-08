"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";

import AirlinesApi, { type IAirline } from "@/apis/airlines";
import { Header } from "@/components/common/header";
import axiosInstance from "@/libs/axiosInstance";
import { extractData } from "@/utils/apiUtils";
import { Button } from "@/components/common/button";
import { Switch } from "@/components/common/switch";
import Link from "next/link";
import { Edit } from "@/components/icons";
import { useTranslations } from "next-intl";
import { useUpdateAirline } from "@/components/hooks/airlines/useAirlines";
import AgencyInfoCard from "@/components/agencies/AgencyInfoCard";

interface AirlineDetailPageProps {
    params: Promise<{ locale: string; airlineId: string }>;
}

export default function AirlineDetailPage(props: AirlineDetailPageProps) {
    const t = useTranslations("translations");

    const { locale, airlineId } = use(props.params);

    const api = new AirlinesApi(axiosInstance);
    const updateAirline = useUpdateAirline();

    const { data } = useQuery<IAirline>({
        queryKey: ["airline", airlineId],
        queryFn: async () => {
            const resp = await api.getDetail(airlineId);
            return extractData<IAirline>(resp);
        },
        staleTime: 0,
        retry: 2,
    });

    async function handleUpdateStatus(checked: boolean) {
        await updateAirline.mutateAsync({ id: airlineId, data: { isActive: checked } });
    }

    return (
        <div className="w-full">
            <Header title={t("pages.airlines.airline_detail")} locale={locale} type="back" backLink={`/${locale}/panel/airlines`} />

            <div className="w-full bg-white px-6 py-[28px]">
                <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
                    <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
                        <p className="flex-[3] text-lg font-semibold">
                            {locale === 'en' ? data?.name : data?.nameAr}
                        </p>
                        <div className="flex flex-row-reverse flex-wrap items-center justify-center gap-3">


                            <Button variant="outline">
                                <Switch
                                    checked={data?.isActive}
                                    onCheckedChange={handleUpdateStatus}
                                    disabled={updateAirline.isPending}
                                />
                                {data?.isActive
                                    ? t("common.buttons.active")
                                    : t("common.buttons.deactive")}
                            </Button>
                            <Button
                                variant="outline"
                                className="disabled:cursor-not-allowed"

                            >
                                <Link
                                    href={`/${locale}/panel/airlines/${airlineId}/edit`}
                                    className="flex items-center gap-2"
                                >
                                    <Edit />
                                    {t("common.buttons.edit")}
                                </Link>
                            </Button>


                        </div>
                    </div>
                    <hr className="w-full bg-[#F2F4F7]" />
                    <div className="p-6">
                        {data && (
                            <>
                                <div className="rounded-[10px] border border-[D0D5DD] mb-4 p-4">
                                    <div className="flex items-center gap-4">
                                        {(data?.avatar || data?.logo) && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={`${((data?.avatar as any) || (data?.logo as any))}${data?.updatedAt ? `?t=${encodeURIComponent(data.updatedAt)}` : ''}`}
                                                alt={data?.name || "airline"}
                                                className="h-32 w-32 rounded-full object-contain"
                                            />
                                        )}
                                        <div>
                                            <div className="text-lg font-semibold">{locale === 'ar' ? data?.nameAr : data?.name}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

                                    <AgencyInfoCard
                                        title={t("components.table.fields.code")}
                                        message={[data?.iataCode, data?.icaoCode].filter(Boolean).join(" / ")}
                                    />
                                    <AgencyInfoCard
                                        title={t("components.table.fields.status")}
                                        message={data?.isActive ? t("common.buttons.active") : t("common.buttons.deactive")}
                                    />
                                </div>
                            </>

                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}


