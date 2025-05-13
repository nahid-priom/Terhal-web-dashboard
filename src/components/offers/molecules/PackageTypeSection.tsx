import { useTranslations } from 'next-intl';
import { UseFormReturn } from 'react-hook-form';
import SelectOption from '@/components/common/selectOption';

interface PackageTypeSectionProps {
    form: UseFormReturn<any>;
    locale: string;
    packageOptions: { value: string; label: string }[];
}

export const PackageTypeSection = ({
    form,
    packageOptions,
}: PackageTypeSectionProps) => {
    const t = useTranslations('translations');

    return (
        <div>
            <div className="my-4 border-b border-[#E4E7EC] pb-4 text-base font-medium text-[#1A1A1E]">
                {t('components.table.fields.package_type')}
            </div>
            <div className="flex flex-wrap gap-4">
                <div className="w-full lg:w-1/4">
                    <SelectOption
                        form={form}
                        name="offerType"
                        label={t('components.table.fields.type_of_package')}
                        options={packageOptions}
                        displayValue={option => option.label}
                        valueKey="value"
                    />
                </div>
            </div>
        </div>
    );
}; 