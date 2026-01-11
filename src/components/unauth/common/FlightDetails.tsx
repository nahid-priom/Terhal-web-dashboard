import { IFlight } from '@/apis/flights'
import { Airplane, AirplaneOutline } from '@/components/icons'
import FlightDuration from '@/components/offers/FlightDuration'
import { minsToHoursMinutes } from '@/utils/Helpers'
import { dateFormatterWithMonthLocale } from '@/utils/locale-date'
import React, { useMemo } from 'react'

function FlightDetails({ flight, locale, t }: { flight: any, locale: string, t: any }) {
    const airlines = useMemo(() => {
        if (!flight?.segments?.length) return [];

        const map = new Map();

        flight.segments.forEach((segment: any) => {
            const airline = segment?.airline;
            if (airline?.id && !map.has(airline.id)) {
                map.set(airline.id, airline);
            }
        });

        return Array.from(map.values());
    }, [flight?.segments]);
    const layoverDuration = useMemo(() => {
        if (!Array.isArray(flight?.segments)) return 0;

        let total = 0;

        for (let i = 0; i < flight.segments.length - 1; i++) {
            const currentToDate = flight.segments[i]?.to?.date;
            const nextFromDate = flight.segments[i + 1]?.from?.date;

            if (currentToDate && nextFromDate) {
                const toTime = new Date(currentToDate).getTime();
                const fromTime = new Date(nextFromDate).getTime();

                if (!isNaN(toTime) && !isNaN(fromTime)) {
                    total += fromTime - toTime;
                }
            }
        }

        return total;
    }, [flight?.segments]);
    const totalFlightDurationMins = useMemo(() => {
        if (!Array.isArray(flight?.segments)) return 0;

        const totalDuration = flight.segments.reduce(
            (total: number, segment: any) => total + (segment?.durationMinutes || 0),
            0
        );

        return totalDuration + layoverDuration / 1000 / 60; // convert ms → minutes
    }, [flight?.segments, layoverDuration]);

    return (
        <div className="py-2" key={flight.id}>
            <div className="mb-3 text-lg font-medium text-[#3D3D3D]">
                {flight.flightType === "departure"
                    ? t("components.table.fields.departure_flight")
                    : t("components.table.fields.inbound_flight")}
            </div>

            <div className="mb-3 rounded-2xl border border-[#E7E7E7] p-1 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]">
                <div className="mb-2 rounded-2xl border border-[#E7E7E7] bg-[#F6F6F6] p-4">
                    <div className="flex items-center gap-3">
                        {/* Logos */}
                        <div className="flex space-x-2">
                            {airlines.map((airline: any) => (
                                <div
                                    key={airline.id}
                                    className="size-[48px] rounded-full border bg-white"
                                >
                                    <img
                                        className="size-full rounded-full object-contain"
                                        src={airline.avatar}
                                        alt={locale === "ar" ? airline.nameAr : airline.name}
                                    />
                                </div>
                            ))}
                        </div>

                        {/* Names */}
                        <div>
                            <div className="text-sm font-medium text-[#353535]">
                                {airlines
                                    .map((airline: any) =>
                                        locale === "ar" ? airline.nameAr : airline.name
                                    )
                                    .join(" + ")}
                            </div>

                            <div className="text-xs font-normal text-[#5D5D5D]">
                                {flight.segments.length - 1}{" "}
                                {t("components.table.fields.layovers")}
                            </div>
                        </div>
                    </div>


                    <div className="my-4 h-px w-full bg-[#E7E7E7]"></div>

                    <div className="flex w-full items-center">
                        <div className="w-1/3">
                            <div className="text-xs font-normal text-[#888888]">
                                {t("components.table.fields.from")}
                            </div>
                            <div className="text-base font-medium text-[#353535] capitalize">
                                {locale === "ar"
                                    ? flight?.segments[0]?.from?.city?.labelAr
                                    : flight?.segments[0]?.from?.city?.label}
                            </div>
                            <div className="text-base font-medium text-gray-400 capitalize">
                                {locale === "ar"
                                    ? flight?.segments[0]?.from?.airport?.nameAr
                                    : flight?.segments[0]?.from?.airport?.name}{" - "}
                                {flight?.segments[0]?.from?.airport?.code}
                            </div>
                        </div>

                        <div className="relative w-2/3">
                            <div
                                className="pseudo-lines relative mx-auto my-2 block w-fit before:absolute before:right-[30px] before:top-[11px] before:h-px before:w-[50px] before:border before:border-dashed before:border-[#5F9AA5] before:content-[''] after:absolute
                        after:left-[30px] after:top-[11px] after:h-px after:w-[50px] after:border after:border-dashed after:border-[#5F9AA5] after:content-[''] lg:before:w-[100px] lg:after:w-[100px]"
                            >
                                {locale === 'ar' ? <div className="rtl:rotate-180">
                                    <Airplane />
                                </div> : <Airplane />}
                            </div>
                            <div className="text-center text-sm font-normal text-[#888888]">
                                {flight?.segments[0]?.from?.hour}
                            </div>
                        </div>

                        <div className="w-1/3">
                            <div className="text-xs font-normal text-[#888888]">
                                {t("components.table.fields.to")}
                            </div>
                            <div className="text-base font-medium text-[#353535] capitalize">
                                {locale === "ar"
                                    ? flight?.segments[flight.segments.length - 1]?.to?.city?.labelAr
                                    : flight?.segments[flight.segments.length - 1]?.to?.city?.label}
                            </div>
                            <div className="text-base font-medium text-gray-400 capitalize">
                                {locale === "ar"
                                    ? flight?.segments[flight.segments.length - 1]?.to?.airport?.nameAr
                                    : flight?.segments[flight.segments.length - 1]?.to?.airport?.name}{" - "}
                                {flight?.segments[flight.segments.length - 1]?.to?.airport?.code}
                            </div>
                        </div>
                    </div>
                    <FlightDuration mins={totalFlightDurationMins} />
                    <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-3">
                        <div className="flex gap-1 flex-col justify-center items-center">
                            <div className="text-xs font-normal text-[#888888]">
                                {t("components.table.fields.flight_type")}
                            </div>
                            <div className="text-sm font-medium text-[#353535]">
                                {flight?.class === "economy"
                                    ? `${t("components.table.fields.economy")}`
                                    : flight?.class === "premium_economy"
                                        ? `${t("components.table.fields.premium_economy")}`
                                        : flight?.class === "business"
                                            ? `${t("components.table.fields.business")}`
                                            : flight?.class === "first_class"
                                                ? `${t("components.table.fields.first_class")}`
                                                : flight?.class}
                            </div>
                        </div>
                        <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                        <div className="flex gap-1 flex-col justify-center items-center">
                            <div className="text-xs font-normal text-[#888888]">
                                {t("components.table.fields.luggage_count")} (kg)
                            </div>
                            <div className="text-sm font-medium text-[#353535]">
                                {flight?.segments[0]?.luggageKG}
                            </div>
                        </div>
                        <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                        <div className="flex gap-1 flex-col justify-center items-center">
                            <div className="text-xs font-normal text-[#888888]">
                                {t("components.table.fields.pieces")}
                            </div>
                            <div className="text-sm font-medium text-[#353535]">
                                {flight?.pieces || flight?.segments[0]?.pieces || 0}
                            </div>
                        </div>
                        <div className="mx-4 h-6 w-px bg-[#E7E7E7]"></div>
                        <div className="flex gap-1 flex-col justify-center items-center">
                            <div className="text-xs font-normal text-[#888888]">{t('components.table.fields.carry_on')}: </div>
                            <div className="text-sm font-medium text-[#353535]">
                                {flight?.carryOnPieces ? flight.carryOnPieces : flight?.segments?.[0]?.carryOnPieces || 0}
                            </div>
                        </div >
                    </div>
                </div>

                <div className="px-3 py-4">
                    {flight?.segments?.map((segment: any, index: any) => {
                        const currentToDate = flight.segments[index]?.to?.date;
                        const nextFromDate = flight.segments[index + 1]?.from?.date;

                        let layoverDuration = 0;

                        if (currentToDate && nextFromDate) {
                            const toTime = new Date(currentToDate).getTime();
                            const fromTime = new Date(nextFromDate).getTime();

                            if (!isNaN(toTime) && !isNaN(fromTime)) {
                                layoverDuration = fromTime - toTime;
                            }
                        }
                        const amadeusSegment =
                            flight?.amadeusOffer?.itineraries?.[0]?.segments?.[index];

                        const departureTerminal = amadeusSegment?.departure?.terminal;
                        const arrivalTerminal = amadeusSegment?.arrival?.terminal;


                        return <div key={index}>
                            <div className="mb-3">
                                <div className="text-xs font-normal text-[#888888]">
                                    {dateFormatterWithMonthLocale(
                                        (segment?.from?.date ??
                                            new Date().toString()) as unknown as Date,
                                        locale
                                    )}
                                </div>
                                <div className="text-lg font-medium text-[#353535]">
                                    {segment.from.hour}
                                </div>
                                <div className="text-sm font-normal text-[#888888] capitalize">
                                    {locale === "ar"
                                        ? segment.from?.city?.labelAr
                                        : segment.from?.city?.label}

                                    {departureTerminal && (
                                        <div>
                                            {t("components.table.fields.terminal")}:{" "}
                                            <span className="font-semibold">{departureTerminal}</span>
                                        </div>
                                    )}
                                </div>

                            </div>

                            <div className="">
                                <div className="text-xs font-normal text-[#888888]">
                                    {dateFormatterWithMonthLocale(
                                        (segment?.to?.date ??
                                            new Date().toString()) as unknown as Date,
                                        locale
                                    )}
                                </div>
                                <div className="text-lg font-medium text-[#353535]">
                                    {segment.to.hour}
                                </div>
                                <div className="text-sm font-normal text-[#888888] capitalize">
                                    {locale === "ar"
                                        ? segment.to?.city?.labelAr
                                        : segment.to?.city?.label}
                                    {arrivalTerminal && (
                                        <div>
                                            {t("components.table.fields.terminal")}:{" "}
                                            <span className="font-semibold">{arrivalTerminal}</span>
                                        </div>
                                    )}
                                </div>


                            </div>
                            <div className="text-sm font-normal text-[#888888] flex justify-start items-center">
                                <FlightDuration mins={segment?.durationMinutes || 0} />
                            </div>

                            {index !== flight.segments.length - 1 && (
                                <div className="my-6 flex flex-col items-start justify-start rounded-full bg-[#F6F6F6] px-4 py-2 flex-wrap">
                                    <div className="flex items-center gap-2">
                                        <div className="rtl:rotate-90">
                                            <AirplaneOutline />
                                        </div>
                                        <div className="text-sm font-normal">
                                            {t("components.table.fields.layover_in")}
                                        </div>
                                        <div className="text-sm font-medium capitalize">
                                            {locale === "ar"
                                                ? flight.segments[index + 1]?.from?.city
                                                    ?.labelAr
                                                : flight.segments[index + 1]?.from?.city
                                                    ?.label},

                                        </div> {" "}
                                        <div className="text-sm font-medium text-gray-400 capitalize">
                                            {locale === "ar"
                                                ? flight.segments[index + 1]?.from?.city.country
                                                    ?.labelAr
                                                : flight.segments[index + 1]?.from?.city.country
                                                    ?.label}

                                        </div>

                                    </div>
                                    <div className="text-sm font-medium text-gray-400  pl-6">
                                        {locale === "ar"
                                            ? flight.segments[index + 1]?.from?.airport
                                                ?.nameAr
                                            : flight.segments[index + 1]?.from?.airport
                                                ?.name}{" - "}
                                        {flight.segments[index + 1]?.from?.airport
                                            ?.code}

                                    </div>
                                    <div className="text-sm font-medium text-gray-400  pl-6">
                                        {t('components.table.fields.layover_duration')}    {minsToHoursMinutes((layoverDuration / 1000) / 60)} Hrs

                                    </div>
                                </div>
                            )}
                        </div>
                    })}
                </div>
            </div>
        </div>
    )
}

export default FlightDetails