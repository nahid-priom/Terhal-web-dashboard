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
  placeholder?: string;
}

const AgencySelect: React.FC<AgencySelectProps> = ({ agencies = [], onSelect, selectedAgency, placeholder }) => {
  const t = useTranslations('translations');
  const [internalSelected, setInternalSelected] = useState<Agency | null>(selectedAgency ?? null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setInternalSelected(selectedAgency ?? null);
    if (!selectedAgency) {
      setSearchTerm(''); // Reset search input when agency selection is cleared
    }
  }, [selectedAgency]);

  // Filter agencies based on search input
  const filteredAgencies = agencies.filter((agency: any) =>
    agency.agencyName.toLowerCase().includes(searchTerm.toLowerCase()),
  );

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
        {/* Search Input */}
        <div className="p-2">
          <input
            type="text"
            placeholder="Search agency..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full rounded-md border px-3 py-2 focus:outline-none"
          />
        </div>

        {/* Agency List */}
        {filteredAgencies.length > 0
          ? (
              filteredAgencies.map((agency: any) => (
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
