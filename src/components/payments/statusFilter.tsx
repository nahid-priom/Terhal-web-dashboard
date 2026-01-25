'use client';

import * as Popover from '@radix-ui/react-popover';
import { ChevronDown, Trash2, ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { Button } from '@/components/common/button';
import { StatusFilter } from '@/components/common/statusFilter';

type StatusFiltersProps = {
  onChange: (status: string) => void;
  selectedStatus?: string;
  onDeletedClick: () => void;   // enter deleted view
  onBackToActive: () => void;   // exit deleted view
  isDeletedView: boolean;
  role?: string
};

function StatusFilters({
  onChange,
  selectedStatus = '',
  onDeletedClick,
  role,
  onBackToActive,
  isDeletedView,
}: StatusFiltersProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [status, setStatus] = useState(selectedStatus);
  const t = useTranslations('translations');

  useEffect(() => {
    setStatus(selectedStatus);
  }, [selectedStatus]);

  const statusOptions = [
    { label: t('components.table.fields.all'), value: '' },
    { label: t('common.status.pending'), value: 'PENDING' },
    { label: t('common.status.paid'), value: 'PAID' },
    { label: t('common.status.cancelled'), value: 'CANCELLED' },
    { label: t('common.status.refunded'), value: 'REFUNDED' },
  ];

  const getSelectedStatusLabel = () => {
    if (isDeletedView) {
      return 'Deleted'
    }

    const selectedOption = statusOptions.find(
      option => option.value === selectedStatus
    );

    return selectedOption
      ? selectedOption.label
      : t('components.table.fields.status');
  };

  const handleApply = () => {
    if (!isDeletedView) {
      onChange(status);
    }
    setIsPopoverOpen(false);
  };

  const handleReset = () => {
    setStatus('');
    if (!isDeletedView) {
      onChange('');
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Deleted / Back to Active toggle */}
      {role === 'admin' ? <Button
        variant={isDeletedView ? 'default' : 'outline'}
        onClick={isDeletedView ? onBackToActive : onDeletedClick}
        className="flex items-center gap-2"
      >
        {isDeletedView ? <ArrowLeft size={16} /> : <Trash2 size={16} />}
        {isDeletedView
          ? 'Back to active bookings'
          : 'Deleted bookings'}
      </Button> : null}

      {/* Status popover (disabled in deleted view) */}
      <Popover.Root open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <Popover.Trigger asChild>
          <button
            disabled={isDeletedView}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors
              ${isDeletedView
                ? 'cursor-not-allowed bg-gray-100 text-gray-400 border-gray-200'
                : isPopoverOpen
                  ? 'bg-secondary text-primary border-primary'
                  : 'bg-gray text-gray-text border-gray-100'
              }
            `}
          >
            {getSelectedStatusLabel()}
            <ChevronDown />
          </button>
        </Popover.Trigger>

        {!isDeletedView && (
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
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={handleReset}
                  >
                    {t('common.buttons.reset')}
                  </Button>
                  <Button className="w-full" onClick={handleApply}>
                    {t('common.buttons.apply')}
                  </Button>
                </div>
              </div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </Popover.Root>
    </div>
  );
}

export default StatusFilters;
