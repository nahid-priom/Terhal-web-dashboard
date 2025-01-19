'use client';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { Button } from '@/components/common/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/common/dialog';
import { StatusFilter } from '@/components/common/statusFilter';
import useRequestColumns from '@/components/hooks/requests/useColumnRequest';
import { useRequests } from '@/components/hooks/requests/useRequest';

import BaseTable from '../panel/BaseTable';

export default function RequestsTable({ locale }: { locale: string }) {
  const { requests, getRequests, meta, deleteRequest } = useRequests();
  const t = useTranslations('translations');

  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [status, setStatus] = useState('');

  // Define filter options
  const statusOptions = [
    { label: 'All', value: '' },
    { label: 'Responded', value: 'responded' },
    { label: 'Not Responded', value: 'not-responded' },
    { label: 'Expired', value: 'expired' },
  ];

  const columns = useRequestColumns(locale, (requestId) => {
    setSelectedRequestId(requestId);
  });

  useEffect(() => {
    getRequests({ page: meta.page, take: meta.take });
  }, []);

  const handleNextPage = () => {
    if (meta.hasNextPage) {
      getRequests({ page: meta.page + 1, take: meta.take });
    }
  };

  const handlePreviousPage = () => {
    if (meta.hasPreviousPage) {
      getRequests({ page: meta.page - 1, take: meta.take });
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedRequestId) { return; }

    await deleteRequest(selectedRequestId);
    setSelectedRequestId(null);

    getRequests({ page: meta.page, take: meta.take });
  };

  useEffect(() => {
    getRequests({ page: meta.page, take: meta.take, status });
  }, [status]);
  return (
    <div className="px-6 py-9">
      <StatusFilter
        status={status}
        setStatus={setStatus}
        options={statusOptions}
      />
      <BaseTable
        columns={columns}
        dateFilter={true}
        data={requests}
        locale={locale}
        meta={meta}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        SearchAction={({ search }) => getRequests({
          page: 1,
          take: meta.take,
          searchTerm: search,
          status,
        })}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!selectedRequestId}
        onOpenChange={() => setSelectedRequestId(null)}
      >
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {t('common.message.delete_title')}
            </DialogTitle>
            <DialogDescription>
              <p className="text-sm">{t('common.message.delete_des')}</p>

              <div className="mt-6 flex w-full flex-col space-y-3">
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-center text-[#F04438]"
                    onClick={handleConfirmDelete}
                  >
                    {t('common.buttons.delete')}
                  </Button>
                </DialogClose>
                <DialogClose className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB] text-center"
                  >
                    {t('common.buttons.cancel')}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
