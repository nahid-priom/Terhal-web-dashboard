import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import SelectOption from '../common/selectOption';
import SimpleSelectOption from '../common/simpleSelectOption';

interface Agency {
  id: string;
  username: string;
  agencyName: string;
  email: string;
  avatar?: string;
}

interface AgencySelectProps {
  agencies: Agency[];
  onSelect?: (selectedAgency: Agency) => void;
  selectedAgency?: Agency | null;
  placeholder?: string;
  // Optional form integration
  form?: UseFormReturn<any>;
  name?: string;
  label?: string;
  searchable?: boolean;
  error?: string;
}

const AgencySelect: React.FC<AgencySelectProps> = ({ agencies = [], onSelect, selectedAgency, placeholder, form, name = 'agencyId', label, searchable = true, error }) => {
  const t = useTranslations('translations');
  const [internalSelected, setInternalSelected] = useState<Agency | null>(selectedAgency ?? null);

  useEffect(() => {
    setInternalSelected(selectedAgency ?? null);
  }, [selectedAgency]);

  const renderOption = (agency: Agency) => (
    <div className="flex items-center gap-2">
      {agency?.avatar && (
        <img src={agency.avatar} alt="" className="size-8 rounded-full border" />
      )}
      <div>
        <p className="font-medium">{agency.agencyName}</p>
        <p className="text-sm text-gray-500">{agency.email}</p>
      </div>
    </div>
  );

  if (form) {
    return (
      <SelectOption
        form={form}
        name={name}
        label={label}
        options={agencies}
        displayValue={renderOption}
        valueKey={'id'}
        placeholder={placeholder || t('common.buttons.select_option')}
        searchable={searchable}
        searchKey={'agencyName'}
        onSelect={(_value, item) => {
          if (item) onSelect?.(item as Agency);
        }}
      />
    );
  }

  return (
    <SimpleSelectOption
      label={label}
      options={agencies}
      displayValue={renderOption}
      valueKey={'id'}
      value={internalSelected?.id ?? ''}
      onChange={(value, item) => {
        const selected = item || agencies.find(a => String(a.id) === value) || null;
        setInternalSelected(selected as Agency | null);
        if (selected) onSelect?.(selected as Agency);
      }}
      placeholder={placeholder || t('common.buttons.select_option')}
      searchable={searchable}
      searchKey={'agencyName'}
      searchByDisplayValue={false}
      error={error}
    />
  );
};

export default AgencySelect;
