import { IAirline } from '@/apis/airlines';
import { IAirport } from '@/apis/airports';
import { ICity } from '@/apis/cities';
import { transformFormToJSON } from '@/utils/transformFormToJSON ';
import { flightSchema } from '@/validations/flights';
import { yupResolver } from '@hookform/resolvers/yup';
import moment from 'moment';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import AirlineSelect from '../_AirlinesSelectOptions';
import AirportSelect from '../_Airports';
import LayoverSection from '../_LayoverSection';
import { Button } from '../common/button';
import DatePickerField from '../common/datePickerField';
import { Form as FormComponent } from '../common/form';
import { Label } from '../common/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../common/select';
import { Switch } from '../common/switch';
import TimePicker from '../common/TimePicker';
import { useCities } from '../hooks/cities/useCities';
import DestinationSelect from './DestinationSelect';
import { IOfferData } from './FlightSection';


const buildLayoversFromSegments = (segments: any[]) => {
    return segments.slice(0, -1).map((seg, i) => {
        const nextSeg = segments[i + 1];
        const isLast = i === segments.length - 2;

        return {
            airlineId: seg.airline?.iataCode || '',
            airlineObject: seg.airline || null,
            airportId: '',
            airportObject: null,
            fromCode: seg.from?.city?.code || '',
            fromObject: seg.from?.city || null,
            toCode: seg.to?.city?.code || '',
            toObject: seg.to?.city || null,
            startDate: seg.from?.date ? moment.utc(seg.from.date).toDate() : null,
            startTime: seg.from?.date ? moment.utc(seg.from.date).format('HH:mm') : '',
            endDate: seg.to?.date ? moment.utc(seg.to.date).toDate() : null,
            endTime: seg.to?.date ? moment.utc(seg.to.date).format('HH:mm') : '',
            departureDate: isLast && nextSeg?.from?.date ? moment.utc(nextSeg.from.date).toDate() : null,
            departureTime: isLast && nextSeg?.from?.date ? moment.utc(nextSeg.from.date).format('HH:mm') : '',
            segmentFlightNumber: seg.flightNumber || '',
            terminal: seg.terminal || '',
        };
    });
};

const AddFlightManual = ({
    onFinish,
    flightType = 'departure',
    offerData,
    initialData,
}: {
    onFinish: (values: FlightPayload) => void;
    flightType?: string;
    offerData: IOfferData;
    initialData?: any;
}) => {
    const locale = useLocale();
    const isRTL = locale === 'ar';
    const t = useTranslations('translations');

    const initialIsTransit = !!(initialData?.transitDetails?.length > 0);
    const firstSegment = initialData?.segments?.[0];
    const lastSegment = initialData?.segments?.[initialData?.segments?.length - 1];

    const form = useForm<any>({
        resolver: yupResolver(flightSchema) as any,
        defaultValues: initialData ? {
            isTransit: initialIsTransit,
            airlineId: firstSegment?.airline?.iataCode || '',
            airlineObject: firstSegment?.airline || null,
            airportId: initialData?.terminal?.code || '',
            airportObject: initialData?.terminal?.code ? { iataCode: initialData.terminal.code } : null,
            flightNumber: initialData?.flightNumber || '',
            fromCode: firstSegment?.from?.city?.code || offerData?.fromCode?.code || '',
            fromObject: firstSegment?.from?.city || offerData?.fromCode || null,
            toCode: lastSegment?.to?.city?.code || offerData?.toCode?.code || '',
            toObject: lastSegment?.to?.city || offerData?.toCode || null,
            startDate: firstSegment?.from?.date ? moment.utc(firstSegment.from.date).toDate() : null,
            startTime: firstSegment?.from?.date ? moment.utc(firstSegment.from.date).format('HH:mm') : '',
            endDate: lastSegment?.to?.date ? moment.utc(lastSegment.to.date).toDate() : null,
            endTime: lastSegment?.to?.date ? moment.utc(lastSegment.to.date).format('HH:mm') : '',
            class: initialData?.class?.toLowerCase() || '',
            luggage_count: initialData?.luggage || '',
            pieces: initialData?.pieces || '',
            carry_on: initialData?.carryOnPieces || '',
            layovers: initialIsTransit ? buildLayoversFromSegments(initialData.segments) : [{
                airlineId: '', airlineObject: null,
                airportId: '', airportObject: null,
                fromCode: '', fromObject: null,
                toCode: '', toObject: null,
                startDate: null, startTime: '',
                endDate: null, endTime: '',
                departureDate: null, departureTime: '',
                segmentFlightNumber: '', terminal: '',
            }],
        } : {
            isTransit: false,
            airlineId: '',
            airlineObject: null,
            airportId: '',
            airportObject: null,
            fromCode: offerData?.fromCode?.code || '',
            fromObject: offerData?.fromCode || null,
            toCode: offerData?.toCode?.code || '',
            toObject: offerData?.toCode || null,
            startDate: flightType === 'departure'
                ? (offerData?.startDate ? moment.utc(offerData.startDate).toDate() : null)
                : (offerData?.endDate ? moment.utc(offerData.endDate).toDate() : null),
            startTime: '',
            endDate: null,
            endTime: '',
            class: '',
            luggage_count: initialData?.luggage || '',
            pieces: '',
            carry_on: '',
            layovers: [{
                airlineId: '', airlineObject: null,
                airportId: '', airportObject: null,
                fromCode: '', fromObject: null,
                toCode: '', toObject: null,
                startDate: null, startTime: '',
                endDate: null, endTime: '',
                departureDate: null, departureTime: '',
                segmentFlightNumber: '', terminal: '',
            }],
        },
    });

    const flightStartDate = form.watch('startDate');
    const flightEndDate = form.watch('endDate');

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'layovers',
    });

    const { cities, getCities } = useCities();
    const isTransit = form.watch('isTransit');
    const flightNumberValue = form.watch('flightNumber');
    const flightToCode = form.watch('toCode');
    const errors = form.formState.errors;

    useEffect(() => {
        if (flightNumberValue) {
            const upper = flightNumberValue.toUpperCase();
            if (upper !== flightNumberValue) {
                form.setValue('flightNumber', upper, { shouldValidate: true });
            }
        }
    }, [flightNumberValue]);

    const isFirstRender = useRef(true);
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (!isTransit || fields.length === 0) return;
        fields.forEach((_, index) => {
            form.setValue(`layovers.${index}.startDate`, null);
            form.setValue(`layovers.${index}.startTime`, '');
            form.setValue(`layovers.${index}.endDate`, null);
            form.setValue(`layovers.${index}.endTime`, '');
        });
    }, [flightStartDate, flightEndDate]);

    useEffect(() => {
        if (!isTransit || !flightToCode || fields.length === 0) return;
        const lastIndex = fields.length - 1;
        form.setValue(`layovers.${lastIndex}.toCode`, flightToCode);
    }, [flightToCode, fields.length, isTransit]);

    useEffect(() => {
        getCities('both');
    }, []);

    useEffect(() => {
        if (!offerData) return;

        const fromCity = offerData.fromCode as unknown as ICity | undefined;
        const toCity = offerData.toCode as unknown as ICity | undefined;

        if (!fromCity && !toCity) return;

        const fromExists = cities?.from?.some((c: ICity) => c.code === fromCity?.code);
        const toExists = cities?.to?.some((c: ICity) => c.code === toCity?.code);

        if (fromCity && !fromExists) {
            getCities('from', '', fromCity);
        }
        if (toCity && !toExists) {
            getCities('to', '', toCity);
        }
    }, [cities?.from?.length, cities?.to?.length]);

    const onSubmit = (values: any) => {
        onFinish(transformFormToJSON(values, flightType));
    };

    return (
        <FormComponent {...form}>
            <div className="flex flex-col gap-4">

                {/* Transit Toggle */}
                <div className="flex items-center justify-between gap-2">
                    <Label className="ml-0 text-sm font-normal text-[#344054] !m-0 !p-0">
                        {isRTL ? 'رحلة Transit' : 'Transit Flight'}
                    </Label>
                    <Switch defaultChecked={isTransit} defaultValue={isTransit} onCheckedChange={(value) => form.setValue('isTransit', value)} />
                </div>

                {/* Airline + Airport */}
                <div className="flex gap-4 items-start">
                    <div className="w-full md:w-1/2">
                        <AirlineSelect
                            form={form}
                            name="airlineId"
                            locale={locale}
                            label={isRTL ? 'شركة الطيران' : 'Airline'}
                            onAirlineObject={(airline: IAirline) =>
                                form.setValue('airlineObject', airline)
                            }
                        />
                    </div>
                    <div className="w-full md:w-1/2">
                        <AirportSelect
                            form={form}
                            name="airportId"
                            locale={locale}
                            label={isRTL ? 'مطار (اختياري)' : 'Airport (optional)'}
                            onAirportObject={(airport: IAirport) =>
                                form.setValue('airportObject', airport)
                            }
                        />
                    </div>
                </div>

                {/* Flight Number */}
                <div className="flex flex-col gap-1">
                    <Label
                        htmlFor="flightNumber"
                        className="ml-0 text-sm font-normal text-[#344054] !m-0 !p-0"
                    >
                        {isRTL ? 'رقم الرحلة' : 'Flight Number'}
                    </Label>
                    <input
                        {...form.register('flightNumber')}
                        placeholder="H4YZ-X8N2"
                        className={`w-full rounded-xl border placeholder:text-gray-400 p-3 text-sm focus:outline-none uppercase ${errors.flightNumber ? 'border-red-400' : 'border-gray-300'}`}
                    />
                    {errors.flightNumber && (
                        <p className="text-xs text-red-500">{errors.flightNumber.message as string}</p>
                    )}
                </div>

                {/* From / To + Dates + Times */}
                <div className="w-full pb-4">
                    <div className="flex gap-4 justify-between items-start">
                        <div className="w-full md:w-1/2 flex flex-col gap-2">
                            <DestinationSelect
                                form={form}
                                name="fromCode"
                                cities={cities?.from || []}
                                locale={locale}
                                getCities={(search: string) => getCities('from', search)}
                                label={t('components.table.fields.from_where')}
                                onCityObject={(city: ICity) =>
                                    form.setValue('fromObject', city)
                                }
                            />
                            <DatePickerField
                                label={t('components.table.fields.start_date')}
                                name="startDate"
                                form={form}
                                locale={locale}
                                minDate={new Date()}
                            />
                            <TimePicker
                                value={form.watch('startTime')}
                                onChange={(time) => {
                                    form.setValue('startTime', time, { shouldValidate: true });
                                }}
                            />
                            {errors.startTime && (
                                <p className="text-xs text-red-500">{errors.startTime.message as string}</p>
                            )}
                        </div>

                        <div className="w-full md:w-1/2 flex flex-col gap-2">
                            <DestinationSelect
                                form={form}
                                name="toCode"
                                cities={
                                    cities?.to?.filter(
                                        (city: any) => city.code !== form.watch('fromCode')
                                    ) || []
                                }
                                locale={locale}
                                getCities={(search: string) => getCities('to', search)}
                                label={t('components.table.fields.to_where')}
                                onCityObject={(city: ICity) =>
                                    form.setValue('toObject', city)
                                }
                            />
                            <DatePickerField
                                label={t('components.table.fields.end_date')}
                                name="endDate"
                                form={form}
                                locale={locale}
                                minDate={
                                    form.watch('startDate')
                                        ? new Date(form.watch('startDate'))
                                        : new Date()
                                }
                            />
                            <TimePicker
                                value={form.watch('endTime')}
                                onChange={(time) => {
                                    form.setValue('endTime', time, { shouldValidate: true });
                                }}
                            />
                            {errors.endTime && (
                                <p className="text-xs text-red-500">{errors.endTime.message as string}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Layovers */}
                {isTransit && (
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-gray-700">
                                {isRTL ? 'محطات العبور' : 'Transit Layovers'}
                            </span>
                            <button
                                type="button"
                                onClick={() => {
                                    append({
                                        airlineId: '',
                                        airlineObject: null,
                                        airportId: '',
                                        airportObject: null,
                                        fromCode: '',
                                        fromObject: null,
                                        toCode: flightToCode || '',
                                        toObject: null,
                                        startDate: null,
                                        startTime: '',
                                        endDate: null,
                                        endTime: '',
                                        departureDate: null,
                                        departureTime: '',
                                        segmentFlightNumber: '',
                                        terminal: '',
                                    });
                                }}
                                className="flex items-center gap-1 rounded-lg bg-primary-300 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-400 transition-colors"
                            >
                                + {isRTL ? 'إضافة محطة' : 'Add Layover'}
                            </button>
                        </div>

                        {fields.map((field, index) => (
                            <LayoverSection
                                key={field.id}
                                index={index}
                                form={form}
                                locale={locale}
                                isRTL={isRTL}
                                t={t}
                                onRemove={() => remove(index)}
                                showRemove={fields.length > 1}
                                totalLayovers={fields.length}
                                flightToCity={cities?.to?.find((c: any) => c.code === flightToCode)}
                            />
                        ))}
                    </div>
                )}

                {/* Flight Details Grid */}
                <div className="grid md:grid-cols-4 grid-cols-2 gap-4 pb-2">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344054]">
                            {t('components.table.fields.flight_type')}
                        </label>
                        <Select
                            onValueChange={(value) =>
                                form.setValue('class', value, { shouldValidate: true })
                            }
                            value={form.watch('class')}
                        >
                            <SelectTrigger className={`h-12 ${errors.class ? 'border-red-400' : ''}`}>
                                <SelectValue placeholder={t('common.buttons.search')} />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                                <SelectItem value="economy">{t('components.table.fields.economy')}</SelectItem>
                                <SelectItem value="premium_economy">{t('components.table.fields.premium_economy')}</SelectItem>
                                <SelectItem value="business">{t('components.table.fields.business')}</SelectItem>
                                <SelectItem value="first_class">{t('components.table.fields.first_class')}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344054]">
                            {t('components.table.fields.luggage_count')} (kg)
                        </label>
                        <input
                            {...form.register('luggage_count')}
                            type="number"
                            placeholder="0"
                            className={`w-full rounded-xl border placeholder:text-gray-400 p-3 text-sm focus:outline-none ${errors.luggage_count ? 'border-red-400' : 'border-gray-300'}`}
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344054]">
                            {t('components.table.fields.pieces')}
                        </label>
                        <input
                            {...form.register('pieces')}
                            type="number"
                            placeholder="0"
                            className={`w-full rounded-xl border placeholder:text-gray-400 p-3 text-sm focus:outline-none ${errors.pieces ? 'border-red-400' : 'border-gray-300'}`}
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-[#344054]">
                            {t('components.table.fields.carry_on')}
                        </label>
                        <input
                            {...form.register('carry_on')}
                            type="number"
                            placeholder="0"
                            className={`w-full rounded-xl border placeholder:text-gray-400 p-3 text-sm focus:outline-none ${errors.carry_on ? 'border-red-400' : 'border-gray-300'}`}
                        />
                    </div>
                </div>

                <Button
                    onClick={form.handleSubmit(onSubmit)}
                    className="w-full sticky bottom-3"
                    size="xl"
                >
                    {t('common.buttons.save')}
                </Button>
            </div>
        </FormComponent>
    );
};

export default AddFlightManual;