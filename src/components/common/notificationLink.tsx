'use client';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useState } from 'react';

import { useToast } from '@/components/hooks/common/use-toast';
import { Bell } from '@/components/icons';
import useSocketStore from '@/store/useSocketStore';

import { useNotificationsCount } from '../hooks/notifications/useNotificationsCount';

export default function NotificationLink({ locale }: { locale: string }) {
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null;
  const { notificationsCount, getNotificationsCount } = useNotificationsCount();
  const { toast } = useToast();
  const t = useTranslations('translations');

  const { setNewRequestHandler, setNewInvoiceHandler } = useSocketStore();

  // State to hold unread messages count
  const [totalUnSeen, setTotalUnSeen] = useState(0);

  // Handle new request notification
  const handleNewRequest = useCallback(() => {
    getNotificationsCount();
    toast({
      variant: 'success',
      title: t('common.message.unansweredRequest'),
      description: t('common.message.messageSent'),
    });
  }, [getNotificationsCount, toast, t]);

  // Handle new invoice notification
  const handleNewInvoice = useCallback(() => {
    getNotificationsCount();
    toast({
      variant: 'success',
      title: t('common.message.item_created'),
      description: t('common.message.message_send'),
    });
  }, [getNotificationsCount, toast, t]);

  // Fetch initial unread messages count only for agency role
  useEffect(() => {
    if (role === 'agency') {
      getNotificationsCount();
    }
  }, [getNotificationsCount, role]);

  // Update state when messageStats changes
  useEffect(() => {
    if (role === 'agency' && notificationsCount?.data?.count !== undefined) {
      setTotalUnSeen(notificationsCount.data.count);
    }
  }, [notificationsCount, role]);

  // Listen for real-time updates via WebSocket only for agencies
  useEffect(() => {
    if (role === 'agency') {
      setNewRequestHandler(handleNewRequest);
      setNewInvoiceHandler(handleNewInvoice);
    }
  }, [setNewRequestHandler, setNewInvoiceHandler, handleNewRequest, handleNewInvoice, role]);

  if (role !== 'agency') {
    return null;
  }

  return (
    <>
      {role === 'agency' && (
        <Link href={`/${locale}/panel/notifications`}>
          <div className="relative flex size-10 min-w-10 max-w-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC]">
            {totalUnSeen > 0 && (
              <div className="absolute right-[-3px] top-[-9px] flex size-6 items-center justify-center rounded-full border border-[#F9FAFB] bg-[#B3261E] px-2 py-1 text-xxs text-white">
                {totalUnSeen}
              </div>
            )}
            <Bell />
          </div>
        </Link>
      )}
    </>
  );
}
