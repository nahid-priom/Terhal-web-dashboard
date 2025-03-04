import { useTranslations } from 'next-intl';
import { useState } from 'react';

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
  onSelect?: (selectedAgency: any) => void;
  placeholder?: string;
}

const AgencySelect: React.FC<AgencySelectProps> = ({ agencies, onSelect, placeholder }) => {
  const t = useTranslations('translations');
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);

  // Ensure `agencies` is always an array
  const agencyList = Array.isArray(agencies) ? agencies : [];

  return (
    <Select
      onValueChange={(value) => {
        const agency = agencyList.find(a => String(a.id) === value);
        if (agency) {
          setSelectedAgency(agency);
          if (onSelect) { onSelect(agency); }
        }
      }}
      value={selectedAgency ? String(selectedAgency.id) : ''}
    >
      <SelectTrigger className="h-14">
        <SelectValue placeholder={placeholder || t('common.buttons.select_option')}>
          {selectedAgency
            ? (
                <div className="flex items-center gap-2">
                  <img src={selectedAgency.avatar || ''} alt="" className="size-8 rounded-full border" />
                  <div>
                    <p className="font-medium">{selectedAgency.agencyName}</p>
                    <p className="text-sm text-gray-500">{selectedAgency.email}</p>
                  </div>
                </div>
              )
            : (
                placeholder || t('common.buttons.select_option')
              )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {agencyList.length > 0
          ? (
              agencyList.map(agency => (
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
              <div className="p-3 text-center text-gray-500">No agencies available</div>
            )}
      </SelectContent>
    </Select>
  );
};

export default AgencySelect;
