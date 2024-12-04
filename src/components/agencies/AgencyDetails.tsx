'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect } from 'react';

import { Button } from '../common/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../common/dialog';
import { Switch } from '../common/switch';
import { useAgency } from '../hooks/agencies/useAgency';
import { Edit } from '../icons';
import { TrashIcon } from '../icons/Icons';
import AgencyInfoCard from './AgencyInfoCard';

export default function AgencyDetails({
  agencyId,
  locale,
}: {
  agencyId: string;
  locale: string;
}) {
  const { agency, getAgency, removeAgency, loading, onUpdateAgency }
      = useAgency();
  const router = useRouter();

  useEffect(() => {
    getAgency(agencyId);
  }, []);

  const t = useTranslations('Agency');
  const a = useTranslations('Actions');
  return (
    <Dialog>
      <div className="px-[24px] py-[20px]">
        <div className="rounded-t-[16px] border border-solid border-[#F2F4F7] bg-[#FCFCFD]">
          <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
            <p className="flex-[3] text-lg font-semibold">
              {agency?.agencyName ?? ''}
            </p>
            <div className="flex flex-row flex-wrap items-center justify-center gap-3">
              <Link href={`/${locale}/panel/agencies/${agencyId}/edit`}>
                <Button
                  variant="outline"
                  className="flex items-center justify-between gap-2 rounded-[12px]"
                >
                  <Edit />
                  <p>{a('edit')}</p>
                </Button>
              </Link>
              <DialogTrigger>
                <Button
                  disabled={loading}
                  variant="outline"
                  className="flex items-center justify-between gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
                >
                  <TrashIcon borderColor="#F04438" />
                  <p className="mt-1">{a('delete')}</p>
                </Button>
              </DialogTrigger>

              <Button
                variant="outline"
                className="flex items-center justify-between gap-2 rounded-[12px] bg-[#F9FAFB]"
              >
                <p>
                  {agency?.status && agency?.status === 'active' ? a('active') : a('deactive')}
                </p>
                <Switch
                  checked={agency?.status === 'active'}
                  onCheckedChange={async () => {
                    if (agency?.id) {
                      await onUpdateAgency(agency.id || '', {
                        status: agency?.status === 'active' ? 'deactive' : 'active',
                      });
                      await getAgency(agencyId);
                    }
                  }}
                />
              </Button>
            </div>
          </div>
          <hr className="w-full bg-[#F2F4F7]" />

          {/* Agency Information */}
          {/* Avatar Upload */}
          <div className="relative mb-6 size-[120px] p-4">
            <Image
              src={agency?.avatar || ''}
              alt="Agency Avatar"
              width={100}
              height={100}
              className="size-full rounded-full object-cover"
              unoptimized
            />
          </div>

          {/* Banner Upload */}
          <div className="p-4">
            <div className="relative mb-6 h-[200px] w-full rounded-lg border border-[#E7E7E7] bg-gray-200">
              {agency?.banner
                ? (
                    <Image
                      src={agency.banner}
                      alt="banner upload"
                      layout="fill"
                      objectFit="cover"
                      className="w-full rounded-lg object-cover"
                    />
                  )
                : null}
            </div>
          </div>

          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">{t('agency_information')}</p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AgencyInfoCard title={t('agency_name')} message={agency?.agencyName ?? ''} />
                <AgencyInfoCard title={t('agency_username')} message={agency?.username ?? ''} />
                <AgencyInfoCard title={t('email')} message={agency?.email ?? ''} />
                <AgencyInfoCard title={t('whatsapp_number')} message={agency?.whatsappPhone ?? ''} />
                <AgencyInfoCard title={t('description')} message={agency?.description ?? ''} />
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle className="text-lg font-[600] rtl:text-right">
            {t('delete_agency_title')}
          </DialogTitle>
          <DialogDescription className="w-full">
            <p className="text-[14px] font-[400] rtl:text-right">
              {t('delete_agency_description')}
            </p>
            <div className="mt-[24px] w-full space-y-3">
              <DialogClose className="w-full">
                <Button
                  onClick={() => {
                    if (agency?.id) {
                      removeAgency(agency.id);
                      router.push(`/${locale}/panel/agencies`);
                    }
                  }}
                  variant="outline"
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
                >
                  {a('delete')}
                </Button>
              </DialogClose>
              <DialogClose className="w-full">
                <Button
                  variant="outline"
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB]"
                >
                  {a('cancel')}
                </Button>
              </DialogClose>
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
