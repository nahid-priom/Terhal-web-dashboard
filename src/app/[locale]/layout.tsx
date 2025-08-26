import { NextIntlClientProvider } from 'next-intl';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getMessages } from 'next-intl/server';

import { Toaster } from '@/components/common/toaster';
import { AppConfig } from '@/utils/AppConfig';

export function generateStaticParams() {
  return AppConfig.locales.map(locale => ({ locale }));
}

type RootLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout(props: RootLayoutProps) {
  const { children } = props;
  const params = await props.params;
  const { locale } = params;
  unstable_setRequestLocale(locale);
  const messages = await getMessages();

  const isRTL = locale === 'ar';

  return (
    <div lang={locale} dir={isRTL ? 'rtl' : 'ltr'}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
        <Toaster />
      </NextIntlClientProvider>
    </div>
  );
}
