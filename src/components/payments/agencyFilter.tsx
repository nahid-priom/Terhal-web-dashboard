'use client';
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import React, { useState } from 'react';

import { Button } from '@/components/common/button';
import { useAgencies } from '@/components/hooks/agencies';
import AgencySelect from '@/components/payments/AgencySelect';

function AgencyFilters() {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const { data: agencies } = useAgencies({ all: true });

  const [selectedAgency, setSelectedAgency] = useState(null);

  const handleAgencySelect = (agency: any) => {
    setSelectedAgency(agency);
  };

  const handleReset = () => {
    setSelectedAgency(null);
  };

  return (
    <Popover.Root onOpenChange={setIsPopoverOpen} open={isPopoverOpen}>
      <Popover.Trigger asChild>
        <button
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors
            ${isPopoverOpen ? 'bg-secondary text-primary border-primary' : 'bg-gray text-gray-text border-gray-100'}`}
        >
          Agency
          <ChevronDown />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="mt-2 w-96 rounded-xl border border-[#E2E0DF] bg-white p-4 shadow-[-3px_6px_12px_0px_rgba(0,0,0,0.05)]"
          side="bottom"
          align="center"
        >
          <div className="flex flex-col gap-3">
            <div className="relative w-full">
              <div className="mb-3 text-sm">Filter By Agency</div>
              <AgencySelect
                agencies={agencies?.data}
                onSelect={handleAgencySelect}
                selectedAgency={selectedAgency}
                onReset={handleReset}
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-50 pt-4">
              <Button variant="secondary" className="w-full" onClick={handleReset}>
                Reset
              </Button>
              <Button className="w-full" onClick={() => setIsPopoverOpen(false)}>
                Apply
              </Button>
            </div>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export default AgencyFilters;
