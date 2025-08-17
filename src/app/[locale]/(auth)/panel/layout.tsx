import { getTranslations } from 'next-intl/server';
import React from 'react';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import ChatLink from '@/components/common/chatLink';
import LanguageSwitcher from '@/components/common/languageSwitcher';
import { AppSidebar } from '@/components/panel/AppSidebar';
import { SidebarProvider, SidebarTrigger } from '@/components/panel/Sidebar';
import NotificationLink from '@/components/common/notificationLink';

export default async function DashboardLayout(props: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  console.log({ locale });

  // Determine if the layout should be RTL or LTR
  const isRTL = locale === 'ar';
  const direction = isRTL ? 'rtl' : 'ltr';
  const layoutClass = isRTL ? 'rtl' : 'ltr';

  const t = await getTranslations({ locale, namespace: 'translations' });

  // const [role, setRole] = useState<string | null>(null);
  //
  // useEffect(() => {
  //   const storedRole = localStorage.getItem('role');
  //   setRole(storedRole || 'agency');
  // }, []);

  return (
    <ProtectedRoute locale={locale}>
      <div dir={direction} className={`dashboard-layout ${layoutClass}`}>
        <SidebarProvider>
          <AppSidebar params={{ locale }} />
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

              <div className=" flex items-center justify-between gap-3">
                <LanguageSwitcher locale={locale} />


                <NotificationLink locale={locale} />

                <ChatLink locale={locale} />
              </div>
            </div>
            {props.children}
          </main>
        </SidebarProvider>
      </div>
    </ProtectedRoute>
  );
}

export const dynamic = 'force-dynamic';

