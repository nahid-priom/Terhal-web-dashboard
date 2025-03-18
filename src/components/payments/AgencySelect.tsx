import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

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
}

const AgencySelect: React.FC<AgencySelectProps> = ({ agencies = [], onSelect, selectedAgency, placeholder }) => {
  const t = useTranslations('translations');
  const [internalSelected, setInternalSelected] = useState<Agency | null>(selectedAgency ?? null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);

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
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Popover.Trigger asChild>
        <button
          className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-left focus:outline-none"
        >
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
                <span className="text-gray-500">{placeholder || t('common.buttons.select_option')}</span>
              )}
          <ChevronDown />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="mt-2 w-full rounded-xl border bg-white p-4 shadow-lg"
          align="end"
          side="bottom"
        >
          {/* Search Input - No Focus Loss */}
          <div className="p-2">
            <input
              type="text"
              placeholder={t('common.buttons.search')}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full rounded-md border px-3 py-2 focus:outline-none"
              autoFocus
            />
          </div>

          {/* Agency List */}
          {filteredAgencies.length > 0
            ? (
                <div className="max-h-60 overflow-y-auto">
                  {filteredAgencies.map((agency: any) => (
                    <div
                      key={agency.id}
                      onClick={() => {
                        setInternalSelected(agency);
                        onSelect?.(agency);
                        setIsOpen(false);
                      }}
                      className="flex cursor-pointer items-center gap-2 p-2 hover:bg-gray-100"
                    >
                      <img src={agency.avatar || ''} alt="" className="size-8 rounded-full border" />
                      <div>
                        <p className="font-medium">{agency.agencyName}</p>
                        <p className="text-sm text-gray-500">{agency.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )
            : (
                <div className="p-3 text-center text-gray-500">No agencies found</div>
              )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
};

export default AgencySelect;
