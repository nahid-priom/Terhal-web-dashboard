import { useTranslations } from 'next-intl';
import React from 'react';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LanguageSwitcher from '@/components/common/languageSwitcher';
import ReactQueryProvider from '@/components/common/ReactQueryProvider';
import { Bell, Chat } from '@/components/icons';
import { AppSidebar } from '@/components/panel/AppSidebar';
import { SidebarProvider, SidebarTrigger } from '@/components/panel/Sidebar';

export default function DashboardLayout(props: { children: React.ReactNode; params: { locale: string } }) {
  const { locale } = props.params;

  // Determine if the layout should be RTL or LTR
  const isRTL = locale === 'ar';
  const direction = isRTL ? 'rtl' : 'ltr';
  const layoutClass = isRTL ? 'rtl' : 'ltr';

  const t = useTranslations('translations');

  return (
    <ProtectedRoute locale={locale}>
      <ReactQueryProvider>
        <div dir={direction} className={`dashboard-layout ${layoutClass}`}>
          <SidebarProvider>
            <AppSidebar params={props.params} />
            <main className="relative w-full">
              <div className="border-b-solid sticky top-0 z-30 flex h-[83px] items-center justify-between border-b border-b-[#E4E7EC] bg-white px-3">
                <div className="flex items-center justify-start">
                  <SidebarTrigger />
                  <div className="bg-white">
                    <h4 className="text-2xl font-medium ">
                      {t('rootLayout.welcome_message')}
                    </h4>
                    <p className="text-[14px] font-[400] text-[#70707B]">
                      {t('rootLayout.happy_message')}
                    </p>
                  </div>
                </div>

                <div>
                  <LanguageSwitcher locale={props.params.locale} />
                </div>
                <div className="hidden items-center justify-between gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC]">
                    <Bell />
                  </div>
                  <div className="flex size-10 items-center justify-center rounded-full border border-solid border-[#E4E7EC]">
                    <Chat />
                  </div>
                </div>
              </div>
              {props.children}
            </main>
          </SidebarProvider>
        </div>
      </ReactQueryProvider>
    </ProtectedRoute>
  );
}

export const dynamic = 'force-dynamic';
