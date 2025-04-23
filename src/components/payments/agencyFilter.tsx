'use client';
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import { Button } from '@/components/common/button';
import { useAgencies } from '@/components/hooks/agencies';
import AgencySelect from '@/components/payments/AgencySelect';
import { UserListDataSchema } from '@/components/hooks/employees/useEmployee';

// Transform UserListDataSchema to Agency format
const transformToAgency = (agency: UserListDataSchema) => ({
  ...agency,
  avatar: agency.avatar?.filePath || ''
});

function AgencyFilters({ onChange }: { onChange: (agencyId: string) => void }) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const { data: agencies } = useAgencies({ all: true });

  const [selectedAgency, setSelectedAgency] = useState<any | null>(null);
  const t = useTranslations('translations');

  const handleApply = () => {
    onChange(selectedAgency?.id || '');
    setIsPopoverOpen(false);
  };

  return (
    <Popover.Root onOpenChange={setIsPopoverOpen} open={isPopoverOpen}>
      <Popover.Trigger asChild>
        <button className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors
          ${isPopoverOpen ? 'bg-secondary text-primary border-primary' : 'bg-gray text-gray-text border-gray-100'}
        `}
        >
          {t('components.table.fields.agency')}
          <ChevronDown />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="mt-2 w-96 rounded-xl border bg-white p-4 shadow-lg"
          side="bottom"
          align="center"
        >
          <div className="flex flex-col gap-3">
            <div className="relative w-full">
              <div className="mb-3 text-sm">{t('components.table.fields.filter_by_agency')}</div>
              <AgencySelect
                agencies={(agencies?.data || []).map(transformToAgency)}
                onSelect={setSelectedAgency}
                selectedAgency={selectedAgency}
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
              <Button variant="secondary" className="w-full" onClick={() => setSelectedAgency(null)}>
                {t('common.buttons.reset')}
              </Button>
              <Button className="w-full" onClick={handleApply}>
                {t('common.buttons.apply')}
              </Button>
            </div>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default AgencyFilters;
