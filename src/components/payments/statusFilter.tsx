'use client'; // Add this at the top for Next.js if inside `app` directory (React Server Components)
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import { Button } from '@/components/common/button';
import { StatusFilter } from '@/components/common/statusFilter';

function StatusFilters() {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false); // Track Popover state
  const [status, setStatus] = useState('');
  const t = useTranslations('translations');

  const statusOptions = [
    { label: 'All', value: '' },
    { label: 'Pay', value: 'pay' },
    { label: 'Refund', value: 'refund' },
  ];
  return (
    <Popover.Root onOpenChange={setIsPopoverOpen} open={isPopoverOpen}>
      <Popover.Trigger asChild>
        <button
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors
            ${isPopoverOpen ? 'bg-secondary text-primary border-primary' : 'bg-gray text-gray-text border-gray-100'}
          `}
        >
          Status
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
            <StatusFilter
              title={t('components.table.fields.filter_by_status')}
              status={status}
              setStatus={setStatus}
              options={statusOptions}
            />
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-50 pt-4">
              <Button variant="secondary" className="w-full" onClick={() => setStatus('')}>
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

export default StatusFilters;
