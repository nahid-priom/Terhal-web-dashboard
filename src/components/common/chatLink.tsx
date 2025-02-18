'use client';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

import { useMessagesStats } from '@/components/hooks/message/useMessagesStats';
import { Chat } from '@/components/icons';
import useSocketStore from '@/store/useSocketStore';

export default function ChatLink({ locale }: { locale: string }) {
  const role = localStorage.getItem('role');
  const { getMessageStats, messageStats } = useMessagesStats();
  const { setMessageStatsHandler } = useSocketStore();

  // State to hold unread messages count
  const [totalUnreadMessages, setTotalUnreadMessages] = useState(0); // Start with 0 instead of undefined

  // Fetch initial unread messages count
  useEffect(() => {
    getMessageStats();
  }, [getMessageStats]);

  // Update state when messageStats changes
  useEffect(() => {
    if (messageStats?.totalUnreadMessage !== undefined) {
      setTotalUnreadMessages(messageStats.totalUnreadMessage);
    }
  }, [messageStats]);

  // Listen for real-time updates via WebSocket
  useEffect(() => {
    setMessageStatsHandler((newStats) => {
      setTotalUnreadMessages(newStats.totalUnreadMessage);
    });
  }, [setMessageStatsHandler]);

  return (
    <>
      {role === 'agency' && (
        <Link href={`/${locale}/panel/chat`}>
          <div className="relative flex size-10 min-w-10 max-w-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC]">
            {totalUnreadMessages > 0 && (
              <div className="absolute right-[-3px] top-[-9px] flex size-6 items-center justify-center rounded-full border border-[#F9FAFB] bg-[#B3261E] px-2 py-1 text-xxs text-white">
                {totalUnreadMessages}
              </div>
            )}
            <Chat />
          </div>
        </Link>
      )}
    </>
  );
}
