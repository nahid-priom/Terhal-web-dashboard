import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import AirlineSelect from "./_AirlinesSelectOptions";
import AirportSelect from "./_Airports";
import DestinationSelect from "./offers/DestinationSelect";
import DatePickerField from "./common/datePickerField";
import { useCities } from "./hooks/cities/useCities";
import { IAirline } from "@/apis/airlines";
import { IAirport } from "@/apis/airports";
import { ICity } from "@/apis/cities";
import TimePicker from "./common/TimePicker";
import { Label } from "./common/label";

type LayoverProps = {
    index: number;
    form: ReturnType<typeof useForm<any>>;
    locale: string;
    isRTL: boolean;
    t: ReturnType<typeof useTranslations>;
    onRemove: () => void;
    showRemove: boolean;
    totalLayovers: number;
    flightToCity?: any;
};

const LayoverSection = ({
    index,
    form,
    locale,
    isRTL,
    t,
    onRemove,
    showRemove,
    totalLayovers,
    flightToCity,
}: LayoverProps) => {
    const { cities: localCities, getCities } = useCities();
    const stableFlightToCity = useRef(flightToCity);

    useEffect(() => { getCities('both'); }, []);

    useEffect(() => {
        if (flightToCity) stableFlightToCity.current = flightToCity;
    }, [flightToCity]);

    const baseName = `layovers.${index}`;
    const isLastLayover = index === totalLayovers - 1;

    const flightEndDate = form.watch('endDate');
    const flightToCode = form.watch('toCode');
    const currentStartDate = form.watch(`${baseName}.startDate`);
    const currentEndDate = form.watch(`${baseName}.endDate`);
    const currentToCode = form.watch(`${baseName}.toCode`);
    const prevLayoverEndDate = index > 0 ? form.watch(`layovers.${index - 1}.endDate`) : null;
    const flightStartDate = form.watch('startDate');

    const mergedToCities = [
        ...(localCities?.to || []),
        ...(stableFlightToCity.current && !localCities?.to?.find((c: any) => c.code === stableFlightToCity.current.code)
            ? [stableFlightToCity.current]
            : []),
    ];

    useEffect(() => {
        if (isLastLayover && flightToCode && currentToCode !== flightToCode) {
            form.setValue(`${baseName}.toCode`, flightToCode);
            const cityObj = stableFlightToCity.current || flightToCity;
            if (cityObj) {
                form.setValue(`${baseName}.toObject`, cityObj);
            }
        }
    }, [isLastLayover, flightToCode, flightToCity]);

    const startDateMin = (() => {
        if (index === 0 && flightStartDate) return new Date(flightStartDate);
        if (prevLayoverEndDate) return new Date(prevLayoverEndDate);
        if (flightStartDate) return new Date(flightStartDate);
        return new Date();
    })();

    const endDateMin = currentStartDate ? new Date(currentStartDate) : startDateMin;
    const departureDateMin = currentEndDate ? new Date(currentEndDate) : endDateMin;
    const maxDate = flightEndDate ? new Date(flightEndDate) : undefined;

    return (
        <div className="rounded-xl border border-dashed border-primary-200 bg-primary-50/40 p-4 flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-primary-400">
                    {isRTL ? `محطة عبور ${index + 1}` : `Layover ${index + 1}`}
                </span>
                {showRemove && (
                    <button
                        type="button"
                        onClick={onRemove}
                        className="text-xs text-red-500 hover:text-red-700 transition-colors"
                    >
                        {isRTL ? 'إزالة' : 'Remove'}
                    </button>
                )}
            </div>

            {/* Segment Flight Number */}
            <div className="flex flex-col gap-1">
                <label className="text-sm font-normal text-[#344054]">
                    {isRTL ? 'رقم رحلة المحطة' : 'Segment Flight Number'}
                </label>
                <input
                    {...form.register(`${baseName}.segmentFlightNumber`)}
                    placeholder="SV386"
                    className="w-full rounded-xl border border-gray-300 placeholder:text-gray-400 p-3 text-sm focus:outline-none uppercase"
                />
            </div>

            {/* Airline + Airport */}
            <div className="flex gap-4 items-start">
                <div className="w-full md:w-1/2">
                    <AirlineSelect
                        form={form}
                        name={`${baseName}.airlineId`}
                        locale={locale}
                        label={isRTL ? 'شركة الطيران' : 'Airline'}
                        onAirlineObject={(airline: IAirline) =>
                            form.setValue(`${baseName}.airlineObject`, airline)
                        }
                    />
                </div>
                <div className="w-full md:w-1/2">
                    <AirportSelect
                        form={form}
                        name={`${baseName}.airportId`}
                        locale={locale}
                        label={isRTL ? 'مطار' : 'Airport (optional)'}
                        onAirportObject={(airport: IAirport) =>
                            form.setValue(`${baseName}.airportObject`, airport)
                        }
                    />
                </div>
            </div>

            {/* Terminal (optional) */}
            <div className="flex flex-col gap-1">
                <label className="text-sm font-normal text-[#344054]">
                    {isRTL ? 'صالة المطار (اختياري)' : 'Terminal (optional)'}
                </label>
                <input
                    {...form.register(`${baseName}.terminal`)}
                    placeholder="T1"
                    className="w-full rounded-xl border border-gray-300 placeholder:text-gray-400 p-3 text-sm focus:outline-none"
                />
            </div>

            {/* From / To */}
            <div className="flex gap-4 items-start">
                <div className="w-full md:w-1/2">
                    <DestinationSelect
                        form={form}
                        name={`${baseName}.fromCode`}
                        cities={localCities?.from || []}
                        locale={locale}
                        label={t('components.table.fields.from_where')}
                        getCities={(search: string) => getCities('from', search)}
                        onCitySelect={(label: string) => console.log(label)}
                        onCityObject={(city: ICity) =>
                            form.setValue(`${baseName}.fromObject`, city)
                        }
                    />
                </div>
                <div className="w-full md:w-1/2">
                    <DestinationSelect
                        form={form}
                        name={`${baseName}.toCode`}
                        cities={mergedToCities.filter(
                            (city: any) => city.code !== form.watch(`${baseName}.fromCode`)
                        )}
                        locale={locale}
                        label={t('components.table.fields.to_where')}
                        getCities={(search: string) => getCities('to', search)}
                        onCitySelect={(label: string) => console.log(label)}
                        onCityObject={(city: ICity) =>
                            form.setValue(`${baseName}.toObject`, city)
                        }
                        disabled={isLastLayover}
                    />
                    {isLastLayover && flightToCode && (
                        <p className="text-xs text-primary-400 mt-1">
                            {isRTL ? `وجهة نهائية: ${flightToCode}` : `Final destination: ${flightToCode}`}
                        </p>
                    )}
                </div>
            </div>

            {/* Start Date + Time */}
            <div className="flex gap-4 items-start">
                <div className="w-full md:w-1/2 flex flex-col gap-2">
                    <DatePickerField
                        label={t('components.table.fields.start_date')}
                        name={`${baseName}.startDate`}
                        form={form}
                        locale={locale}
                        minDate={startDateMin}
                        maxDate={maxDate}
                    />
                    <TimePicker
                        value={form.watch(`${baseName}.startTime`)}
                        onChange={(time) => form.setValue(`${baseName}.startTime`, time)}
                    />
                </div>
                <div className="w-full md:w-1/2 flex flex-col gap-2">
                    <DatePickerField
                        label={isRTL ? 'وقت الوصول للمحطة' : 'Arrival at Layover'}
                        name={`${baseName}.endDate`}
                        form={form}
                        locale={locale}
                        minDate={endDateMin}
                        maxDate={maxDate}
                    />
                    <TimePicker
                        value={form.watch(`${baseName}.endTime`)}
                        onChange={(time) => form.setValue(`${baseName}.endTime`, time)}
                    />
                </div>
            </div>

            {/* Departure from layover - Last layover only */}
            {isLastLayover && (
                <div className="flex gap-4 items-start">
                    <div className="w-full flex flex-row gap-2">
                        <div className="w-1/2">
                            <DatePickerField
                                label={isRTL ? 'وقت المغادرة من المحطة' : 'Departure from Layover'}
                                name={`${baseName}.departureDate`}
                                form={form}
                                locale={locale}
                                minDate={departureDateMin}
                                maxDate={maxDate}
                            />
                        </div>
                        <div className="flex flex-col gap-3.5 w-1/2">
                            <Label>{isRTL ? 'وقت' : 'Time'}</Label>
                            <TimePicker
                                value={form.watch(`${baseName}.departureTime`)}
                                onChange={(time) => form.setValue(`${baseName}.departureTime`, time)}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LayoverSection;