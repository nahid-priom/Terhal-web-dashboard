'use client';
import { MoreVertical } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React from 'react';

import { useAgency, useRemoveAgency, useUpdateAgency } from '@/components/hooks/agencies';
import { useToast } from '@/components/hooks/common/use-toast';
import { useAgencyHistorySubscription } from '@/components/hooks/subscriptions/useAgencyHistorySubscription';
import { useUpdateSubscription } from '@/components/hooks/subscriptions/useUpdateSubscription';
import { dateWithMonthFormatterLocale } from '@/utils/locale-date';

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
import { Dollar, Edit } from '../icons';
import { TrashIcon } from '../icons/Icons';
import AgencyInfoCard from './AgencyInfoCard';

interface AgencyDetailsProps {
  agencyId: string;
  locale: string;
}

export default function AgencyDetails({ agencyId, locale }: AgencyDetailsProps) {
  const { data: agency, isLoading: agencyLoading } = useAgency(agencyId);
  const { data: historySubscription } = useAgencyHistorySubscription(agencyId);

  const updateAgency = useUpdateAgency();
  const removeAgency = useRemoveAgency();
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations('translations');

  enum PaymentStatus {
    PENDING = 'PENDING',
    EXPIRED = 'EXPIRED',
    ACTIVE = 'ACTIVE',
  }

  const getStatusStyles = (status?: string) => {
    switch (status) {
      case PaymentStatus.PENDING:
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-400' };
      case PaymentStatus.EXPIRED:
        return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-400' };
      case PaymentStatus.ACTIVE:
        return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-400' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-400' };
    }
  };

  const handleUpdateStatus = async () => {
    if (agency?.id) {
      try {
        const newStatus = agency?.status === 'active' ? 'deactive' : 'active';
        await updateAgency.mutateAsync({
          id: agency.id,
          data: { status: newStatus },
        });
      }
      catch (error: any) {
        toast({
          variant: 'error',
          description: error?.message || 'Failed to update agency status.',
        });
      }
    }
  };

  const handleDeleteAgency = () => {
    if (agency?.id) {
      removeAgency.mutate(agency.id, {
        onSuccess: () => {
          router.push(`/${locale}/panel/agencies`);
        },
        onError: (error: any) => {
          toast({
            variant: 'error',
            description: error?.message || 'Failed to delete agency.',
          });
        },
      });
    }
  };

  const updateSubscription = useUpdateSubscription();

  const handleApproveSubscription = async (id: string) => {
    try {
      await updateSubscription.mutateAsync({
        id,
      });
    }
    catch (error: any) {
      toast({
        variant: 'error',
        description: error?.message || 'Failed to approve subscription.',
      });
    }
  };

  return (
    <>
      <Dialog>
        <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD]">
          <div className="my-2 flex h-fit flex-col items-center justify-between gap-4 px-[24px] lg:flex-row">
            <p className="flex-[3] text-lg font-semibold">
              {agency?.agencyName ?? ''}
            </p>
            <div className="flex flex-row flex-wrap items-center justify-center gap-3">
              <Link href={`/${locale}/panel/agencies/${agencyId}/subscription`}>
                <Button variant="outline">
                  <Dollar />
                  Create Subscription
                </Button>
              </Link>

              <Link href={`/${locale}/panel/agencies/${agencyId}/edit`}>
                <Button variant="outline">
                  <Edit />
                  {t('common.buttons.edit')}
                </Button>
              </Link>
              <DialogTrigger asChild>
                <Button disabled={agencyLoading} variant="dangerOutline">
                  <TrashIcon borderColor="#F04438" />
                  {t('common.buttons.delete')}
                </Button>
              </DialogTrigger>

              <Button variant="outline">
                <Switch
                  checked={agency?.status === 'active'}
                  onCheckedChange={handleUpdateStatus}
                />
                {agency?.status && agency?.status === 'active'
                  ? t('common.buttons.active')
                  : t('common.buttons.deactive')}
              </Button>
            </div>
          </div>
          <hr className="w-full bg-[#F2F4F7]" />
          <div className="flex flex-col space-y-4 p-4">
            <div className="relative  size-[120px] rounded-full border border-gray-200">
              <Image
                src={agency?.avatar || '/images/no-image-placeholder.jpg'}
                alt="Agency Avatar"
                width={100}
                height={100}
                className="size-full rounded-full object-cover"
                unoptimized
                priority
              />
            </div>
            <div className="relative  h-[200px] w-full rounded-xl border border-gray-200 bg-gray-200">
              {agency?.banner
                ? (
                    <Image
                      src={agency.banner || '/images/no-image-placeholder.jpg'}
                      alt="Banner upload"
                      layout="fill"
                      objectFit="cover"
                      className="w-full rounded-lg object-cover"
                      unoptimized
                      priority
                    />
                  )
                : null}
            </div>
          </div>

          <div className="w-full p-[24px]">
            <div className="w-full space-y-4">
              <p className="text-[16px] font-medium">
                {t('components.table.fields.agency_information')}
              </p>
              <hr className="w-full bg-[#F2F4F7]" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <AgencyInfoCard
                  title={t('components.table.fields.agency_name')}
                  message={agency?.agencyName ?? ''}
                />
                <AgencyInfoCard
                  title={t('components.table.fields.agency_username')}
                  message={agency?.username ?? ''}
                />
                <AgencyInfoCard
                  title={t('components.table.fields.email')}
                  message={agency?.email ?? ''}
                />
                <AgencyInfoCard
                  title={t('components.table.fields.phoneNumber')}
                  message={agency?.phone ?? ''}
                />
                <AgencyInfoCard
                  title={t('components.table.fields.description')}
                  message={agency?.description ?? ''}
                />
              </div>
            </div>

            <div className="mt-6 w-full space-y-4">
              <p className="text-[16px] font-medium">
                {t('common.sidebar.subscription_label')}
              </p>
              <hr className="w-full bg-[#F2F4F7]" />

              <div className="flex flex-col gap-3">
                {historySubscription && historySubscription.length > 0
                  ? (
                      <div className="w-full overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                        <table className="w-full border-collapse text-left">
                          <thead>
                            <tr className="bg-[#F9FAFB] text-gray-700">
                              <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.start_date')}</th>
                              <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.end_date')}</th>
                              <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.amount')}</th>
                              <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.note')}</th>
                              <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]">{t('components.table.fields.status')}</th>
                              <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]"></th>
                              <th className="border-b px-4 py-3 text-sm font-semibold  text-[#101828]"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {historySubscription?.map((item: any) => {
                              const { bg, text, border } = getStatusStyles(item?.status);
                              return (
                                <tr key={item?.id} className="border-b last:border-none hover:bg-gray-50">
                                  <td className="px-4 py-3 text-sm font-medium text-[#101828]">
                                    {dateWithMonthFormatterLocale(
                                      (item?.startDate
                                        ?? new Date().toString()) as unknown as Date,
                                      locale,
                                    )}
                                  </td>
                                  <td className="px-4 py-3 text-sm font-medium text-[#101828]">
                                    {dateWithMonthFormatterLocale(
                                      (item?.endDate
                                        ?? new Date().toString()) as unknown as Date,
                                      locale,
                                    )}
                                  </td>
                                  <td className="px-4 py-3 text-sm font-medium text-[#101828]">{item?.price}</td>
                                  <td className="px-4 py-3 text-sm font-medium text-[#101828]">{item?.notes}</td>
                                  <td className="px-4 py-3">
                                    <span
                                      className={`inline-block rounded-lg border px-3 py-1 text-sm font-medium ${bg} ${text} ${border}`}
                                    >
                                      {item?.status}
                                    </span>
                                  </td>
                                  <td>
                                    {item.status === 'PENDING' && (
                                      <Button
                                        variant="outline"
                                        onClick={() => handleApproveSubscription(item.id)}
                                      >
                                        Approve
                                      </Button>
                                    )}
                                  </td>
                                  <td>
                                    <MoreVertical />
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )
                  : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <DialogContent className="bg-white">
          <DialogHeader>
            <DialogTitle className="text-lg font-[600] rtl:text-right">
              {t('common.message.delete_title')}
            </DialogTitle>
            <DialogDescription className="w-full">
              <p className="text-[14px] font-[400] rtl:text-right">
                {t('common.message.delete_des')}
              </p>
              <div className="mt-[24px] w-full space-y-3">
                <DialogClose asChild className="w-full">
                  <Button
                    onClick={handleDeleteAgency}
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#F04438] bg-[#FEF3F2] text-[#F04438]"
                  >
                    {t('common.buttons.delete')}
                  </Button>
                </DialogClose>
                <DialogClose asChild className="w-full">
                  <Button
                    variant="outline"
                    className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#F9FAFB]"
                  >
                    {t('common.buttons.cancel')}
                  </Button>
                </DialogClose>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
