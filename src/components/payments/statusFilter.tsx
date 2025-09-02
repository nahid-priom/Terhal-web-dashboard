'use client'; // Add this at the top for Next.js if inside `app` directory (React Server Components)
import * as Popover from '@radix-ui/react-popover';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';

import { Button } from '@/components/common/button';
import { StatusFilter } from '@/components/common/statusFilter';

function StatusFilters({ onChange, selectedStatus }: { onChange: (status: string) => void; selectedStatus?: string }) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [status, setStatus] = useState(selectedStatus || '');
  const t = useTranslations('translations');

  const statusOptions = [
    { label: t('components.table.fields.all'), value: '' },
    { label: t('common.status.pending'), value: 'PENDING' },
    { label: t('common.status.paid'), value: 'PAID' },
    { label: t('common.status.cancelled'), value: 'CANCELLED' },
    { label: t('common.status.refunded'), value: 'REFUNDED' },
  ];

  const getSelectedStatusLabel = () => {
    const selectedOption = statusOptions.find(option => option.value === selectedStatus);
    return selectedOption ? selectedOption.label : t('components.table.fields.status');
  };

  const handleApply = () => {
    onChange(status);
    setIsPopoverOpen(false);
  };

  return (
    <Popover.Root onOpenChange={setIsPopoverOpen} open={isPopoverOpen}>
      <Popover.Trigger asChild>
        <button className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors
          ${isPopoverOpen ? 'bg-secondary text-primary border-primary' : 'bg-gray text-gray-text border-gray-100'}
        `}
        >
          {getSelectedStatusLabel()}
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
            <StatusFilter
              title={t('components.table.fields.filter_by_status')}
              status={status}
              setStatus={setStatus}
              options={statusOptions}
            />
            <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
              <Button variant="secondary" className="w-full" onClick={() => setStatus('')}>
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

export default StatusFilters;
