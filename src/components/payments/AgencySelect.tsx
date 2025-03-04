import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../common/select';

interface Agency {
  id: string;
  username: string;
  agencyName: string;
  email: string;
  avatar?: string;
}

interface AgencySelectProps {
  agencies: any;
  onSelect?: (selectedAgency: Agency) => void;
  selectedAgency?: Agency | null;
  onReset?: () => void;
  placeholder?: string;
}

const AgencySelect: React.FC<AgencySelectProps> = ({ agencies = [], onSelect, selectedAgency, placeholder }) => {
  const t = useTranslations('translations');
  const [internalSelected, setInternalSelected] = useState<Agency | null>(selectedAgency || null);

  useEffect(() => {
    setInternalSelected(selectedAgency ?? null); // Ensures undefined is converted to null
  }, [selectedAgency]);

  return (
    <Select
      onValueChange={(value) => {
        const agency = agencies.find((a: any) => String(a.id) === value);
        if (agency) {
          setInternalSelected(agency);
          onSelect?.(agency);
        }
      }}
      value={internalSelected ? String(internalSelected.id) : ''}
    >
      <SelectTrigger className="h-14">
        <SelectValue placeholder={placeholder || t('common.buttons.select_option')}>
          {internalSelected
            ? (
                <div className="flex items-center gap-2">
                  <img src={internalSelected.avatar || ''} alt="" className="size-8 rounded-full border" />
                  <div>
                    <p className="font-medium">{internalSelected.agencyName}</p>
                    <p className="text-sm text-gray-500">{internalSelected.email}</p>
                  </div>
                </div>
              )
            : (
                placeholder || t('common.buttons.select_option')
              )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {agencies.length > 0
          ? (
              agencies.map((agency: any) => (
                <SelectItem key={agency.id} value={String(agency.id)}>
                  <div className="flex items-center gap-2">
                    <img src={agency.avatar || ''} alt="" className="size-8 rounded-full border" />
                    <div>
                      <p className="font-medium">{agency.agencyName}</p>
                      <p className="text-sm text-gray-500">{agency.email}</p>
                    </div>
                  </div>
                </SelectItem>
              ))
            )
          : (
              <div className="p-3 text-center text-gray-500">No agencies found</div>
            )}
      </SelectContent>
    </Select>
  );
};

export default AgencySelect;
