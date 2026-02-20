'use client';
import Link from 'next/link';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { useMessagesStats } from '@/components/hooks/message/useMessagesStats';
import { Chat } from '@/components/icons';
import useSocketStore from '@/store/useSocketStore';
import Swal from 'sweetalert2';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from '../hooks/common/use-toast';

export default function ChatLink({ locale }: { locale: string }) {
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null;
  const { getMessageStats, messageStats } = useMessagesStats(role);
  const { setMessageStatsHandler } = useSocketStore();
  const pathname = usePathname();

  const t = useTranslations("translations");
  const router = useRouter()
  // State to hold unread messages count
  const [totalUnreadMessages, setTotalUnreadMessages] = useState(0);
  // keep last unread count to avoid spam toasts
  const lastUnreadRef = useRef(0);
  // Handle real-time updates from WebSocket
  const handleMessageStats = useCallback(
    (newStats: any) => {
      if (!newStats) return;
      const nextUnread = Number(newStats?.totalUnreadMessage ?? 0);
      //don't update counter in case user is already inside the chat page
      if (pathname?.includes('/panel/chat')) {
        setTotalUnreadMessages(0);
        return;
      }
      const prevUnread = lastUnreadRef.current;
      //  only toast if unread increased
      if (nextUnread > prevUnread) {
        toast({
          variant: 'success',
          title: t('components.table.types.new_message'),
        });
      }
      setTotalUnreadMessages(newStats.totalUnreadMessage);
    },
    [pathname]
  );

  const checkDataRemoval = (target: string) => {
    if (pathname?.includes('/offers/new')) {
      Swal.fire({
        text: t("validationMessages.changes_not_saved"),
        showCancelButton: true,
        confirmButtonText: t("auth.signIn.continue"),
        cancelButtonText: t("common.buttons.cancel"),
      }).then((result) => {
        /* Read more about isConfirmed, isDenied below */
        if (result.isConfirmed) {
          sessionStorage.removeItem('uploadedMedia')
          sessionStorage.removeItem('createOfferForm')
          sessionStorage.removeItem('createOfferExtras')
          sessionStorage.removeItem('from_city')
          sessionStorage.removeItem('to_city')
          sessionStorage.removeItem('from_code')
          sessionStorage.removeItem('to_code')
          router.push(target)
        }
      });
    } else {
      router.push(target)
    }
  }
  // Fetch initial unread messages count only for agency role
  useEffect(() => {
    if (role === 'agency') {
      getMessageStats();
    }
  }, [getMessageStats, role]);

  // Update state when messageStats changes
  useEffect(() => {
    if (role === 'agency' && messageStats?.totalUnreadMessage !== undefined) {
      setTotalUnreadMessages(messageStats.totalUnreadMessage);
    }
  }, [messageStats, role]);

  // Listen for real-time updates via WebSocket only for agencies
  useEffect(() => {
    if (role === 'agency') {
      setMessageStatsHandler(handleMessageStats);
    }
  }, [setMessageStatsHandler, handleMessageStats, role]);

  if (role !== 'agency') {
    return null;
  }

  return (
    <>
      {role === 'agency' && (
        <button onClick={() => {
          checkDataRemoval(`/${locale}/panel/chat`)
        }} >
          <div className="relative flex size-10 min-w-10 max-w-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC]">
            {totalUnreadMessages > 0 && (
              <div className="absolute right-[-3px] top-[-9px] flex size-6 items-center justify-center rounded-full border border-[#F9FAFB] bg-[#B3261E] px-2 py-1 text-xxs text-white">
                {totalUnreadMessages}
              </div>
            )}
            <Chat />
          </div>
        </button>
      )}
    </>
  );
}
