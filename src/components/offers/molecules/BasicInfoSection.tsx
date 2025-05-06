import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import FloatingInputField from '@/components/common/floatingInputField';
import SelectOption from '@/components/common/selectOption';
import DatePickerField from '@/components/common/datePickerField';
import DestinationSelect from '@/components/offers/DestinationSelect';
import { ICity } from '@/apis/cities';

interface Agency {
    id: string;
    agencyName: string;
    avatar?: {
        filePath: string;
    };
}

interface Category {
    id: string;
    nameAr: string;
    nameEn: string;
}

interface Cities {
    from: ICity[];
    to: ICity[];
}

interface BasicInfoSectionProps {
    form: UseFormReturn<any>;
    locale: string;
    agencies: { data: Agency[] };
    categories: Category[];
    cities: Cities;
    getCities: (type: string, search: string) => Promise<void>;
    role: string;
}

export const BasicInfoSection = ({
    form,
    locale,
    agencies,
    categories,
    cities,
    getCities,
    role,
}: BasicInfoSectionProps) => {
    const t = useTranslations('translations');

    return (
        <>
            <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                    {t('components.table.fields.offer_name')}
                </div>
                <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                        <FloatingInputField
                            label={t('components.table.fields.offer_name')}
                            placeholder=" "
                            form={form}
                            name="name"
                            locale={locale}
                        />
                    </div>
                </div>
            </div>

            <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                    {t('components.table.fields.offer_price')}
                </div>
                <div className="flex flex-wrap gap-4">
                    <div className="w-full md:w-1/4">
                        <FloatingInputField
                            label={t('components.table.fields.adult_price')}
                            placeholder=" "
                            form={form}
                            name="price.adult"
                            locale={locale}
                        />
                    </div>
                    <div className="w-full md:w-1/4">
                        <FloatingInputField
                            label={t('components.table.fields.children_price')}
                            placeholder=" "
                            form={form}
                            name="price.children"
                            locale={locale}
                        />
                    </div>
                    <div className="w-full md:w-1/4">
                        <FloatingInputField
                            label={t('components.table.fields.infant_price')}
                            placeholder=" "
                            form={form}
                            name="price.infant"
                            locale={locale}
                        />
                    </div>
                </div>
            </div>

            {role === 'admin' && (
                <div>
                    <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                        {t('components.table.fields.agency')}
                    </div>
                    <div className="flex flex-wrap gap-4">
                        <div className="w-full lg:w-1/4">
                            <SelectOption
                                form={form}
                                name="agency"
                                label={t('components.table.fields.agency')}
                                options={agencies?.data || []}
                                displayValue={agency =>
                                    agency
                                        ? (
                                            <div className="flex items-center gap-2">
                                                <img
                                                    src={agency?.avatar?.filePath || '/images/no-image-placeholder.jpg'}
                                                    alt={agency.agencyName || 'Agency'}
                                                    className="size-8 rounded-full border"
                                                />
                                                <div>
                                                    <p className="font-medium">{agency.agencyName || 'Unknown'}</p>
                                                </div>
                                            </div>
                                        )
                                        : null}
                                valueKey="id"
                            />
                        </div>
                    </div>
                </div>
            )}

            <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                    {t('components.table.fields.category')}
                </div>
                <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                        <SelectOption
                            form={form}
                            name="category"
                            label="Category"
                            options={categories}
                            displayValue={cat => (locale === 'ar' ? cat.nameAr : cat.nameEn)}
                            valueKey="id"
                            placeholder="Select a category"
                        />
                    </div>
                </div>
            </div>

            <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                    {t('components.table.fields.travel_destination')}
                </div>
                <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                        <DestinationSelect
                            form={form}
                            name="fromCode"
                            cities={cities?.from || []}
                            locale={locale}
                            getCities={(search: string) => getCities('from', search)}
                            label={t('components.table.fields.from_where')}
                        />
                    </div>
                    <div className="w-full lg:w-1/4">
                        <DestinationSelect
                            form={form}
                            name="toCode"
                            cities={cities?.to?.filter(city => city.id !== form.watch('fromCode')) || []}
                            locale={locale}
                            getCities={(search: string) => getCities('to', search)}
                            label={t('components.table.fields.to_where')}
                        />
                    </div>
                </div>
            </div>

            <div>
                <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                    {t('components.table.fields.travel_date')}
                </div>
                <div className="flex flex-wrap gap-4">
                    <div className="w-full lg:w-1/4">
                        <DatePickerField
                            label={t('components.table.fields.start_date')}
                            name="startDate"
                            form={form}
                            locale={locale}
                            minDate={new Date()}
                            onChange={() => form.trigger('endDate')}
                        />
                    </div>
                    <div className="w-full lg:w-1/4">
                        <DatePickerField
                            label={t('components.table.fields.end_date')}
                            name="endDate"
                            form={form}
                            locale={locale}
                            minDate={form.watch('startDate') ? new Date(form.watch('startDate')) : new Date()}
                            onChange={() => form.trigger('endDate')}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}; 