'use client';
import Link from 'next/link';
import React from 'react';
import { useQuery } from '@tanstack/react-query';

import { Bell } from '@/components/icons';
import Notifications from '@/apis/notifications';
import axiosInstance from '@/libs/axiosInstance';
import { IGetUnseenCount } from '@/apis/notifications';

const notificationsApi = new Notifications(axiosInstance);

export default function NotificationLink({ locale }: { locale: string }) {
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null;

  // Query for unseen notifications count
  const { data: unseenCount } = useQuery<IGetUnseenCount>({
    queryKey: ['unseenNotificationsCount'],
    queryFn: async () => {
      const response = await notificationsApi.getUnseenCount();
      return response.data;
    },
    enabled: role === 'agency',
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  if (role !== 'agency') {
    return null;
  }

  const count = unseenCount?.data?.count || 0;

  return (
    <>
      {role === 'agency' && (
        <Link href={`/${locale}/panel/notifications`}>
          <div className="relative flex size-10 min-w-10 max-w-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC]">
            {count > 0 && (
              <div className="absolute right-[-3px] top-[-9px] flex size-6 items-center justify-center rounded-full border border-[#F9FAFB] bg-[#B3261E] px-2 py-1 text-xxs text-white">
                {count}
              </div>
            )}
            <Bell />
          </div>
        </Link>
      )}
    </>
  );
}
