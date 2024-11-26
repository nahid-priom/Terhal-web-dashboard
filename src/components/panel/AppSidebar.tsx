'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  Agencies,
  Home,
  Logout,
  Offer,
  Settings,
} from '@/components/icons';

import { useMe } from '../hooks/auth/useMe';
import { useRefreshToken } from '../hooks/auth/useRefresh';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from './Sidebar';
import { useTranslations } from 'next-intl';

export function AppSidebar(props: { params: { locale: string } }) {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string>('agency');
  const t = useTranslations('Sidebar'); // Initialize translations
  useRefreshToken();
  const me = useMe();

  useEffect(() => {
    const storedRole = localStorage.getItem('role') || 'agency';
    setRole(storedRole);
  }, []);

  // Menu items
  const items = [
    {
      access: ['agency', 'admin'],
      title: t('home_label'), // Use translation here
      url: '/ar/panel',
      icon: Home,
    },
    {
      access: ['agency', 'admin'],
      title: t('offers_label'), // Use translation here
      url: '/ar/panel/offers',
      icon: Offer,
    },
    {
      access: ['admin'],
      title: t('agencies_label'), // Use translation here
      url: '/ar/panel/agencies',
      icon: Agencies,
    },
  ];

  return (
      <Sidebar params={props.params}>
        <SidebarHeader>
          <Image
              src="/images/logo.svg"
              alt="terhal-logo"
              width={100}
              height={100}
              className="border-b-solid h-[74px] w-full border-b border-b-[#E4E7EC] object-contain"
          />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map(
                    (item) =>
                        role && item.access.includes(role) && (
                            <SidebarMenuItem key={item.title}>
                              <SidebarMenuButton
                                  asChild
                                  className={`h-fit ${pathname === item.url ? 'bg-7cb-50' : ''}`}
                              >
                                <a
                                    href={item.url}
                                    className="flex items-center text-[16px] font-medium [&>svg]:size-6"
                                >
                                  <item.icon />
                                  <p>{item.title}</p>
                                </a>
                              </SidebarMenuButton>
                            </SidebarMenuItem>
                        )
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <a
                    href=""
                    className="flex items-center justify-start gap-2 space-x-3 [&>svg]:size-6"
                >
                  <Settings />
                  <p className="">Settings</p>
                </a>
              </SidebarMenuButton>

              <hr className="my-3 w-full" />
              <div className="flex items-center justify-start ">
                <div className="flex flex-[4] items-center justify-start gap-2">
                  <Avatar className="flex size-8 items-center justify-center overflow-hidden rounded-full ring-1 ">
                    <AvatarImage
                        className="rounded-full"
                        src={me ? me.avatar : 'https://github.com/shadcn.png'}
                    />
                    <AvatarFallback>
                      {me?.username?.substring(0, 1) || 'N/A'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-[16px] font-[600] text-[#344054]">
                      {me?.username || 'Guest'}
                    </p>
                    <p className="text-[14px] font-[400] text-[#475467]">
                      {me?.email || 'guest@example.com'}
                    </p>
                  </div>
                </div>
                <div
                    className="flex h-fit flex-[1] cursor-pointer justify-center"
                    onClick={() => {
                      localStorage.removeItem('accessToken');
                      localStorage.removeItem('refreshToken');
                      router.push('/ar/sign-in');
                    }}
                >
                  <Logout />
                </div>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
  );
}
