import { NextIntlClientProvider } from 'next-intl';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getMessages } from 'next-intl/server';
import { Toaster } from '@/components/common/toaster';
import { AppConfig } from '@/utils/AppConfig';
import WhatsAppFloating from '@/components/common/WhatsappFloating';
import TopLoaderProvider from '@/components/common/TopLoaderProvider';
import NextTopLoader from 'nextjs-toploader';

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
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'}>
      <head>
        <link key="font-en-light" rel="preload" href="/fonts/en/GOTHAM-LIGHT.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link key="font-en-medium" rel="preload" href="/fonts/en/GOTHAM-MEDIUM.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link key="font-en-bold" rel="preload" href="/fonts/en/GOTHAM-BOLD.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link key="font-ar-light" rel="preload" href="/fonts/ar/GE_SS_Two_Light.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link key="font-ar-medium" rel="preload" href="/fonts/ar/GE_SS_Two_Medium.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link key="font-ar-bold" rel="preload" href="/fonts/ar/GE_SS_Two_Bold.woff" as="font" type="font/woff" crossOrigin="anonymous" />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {/* <NextTopLoader color="#00817C" /> */}
          <TopLoaderProvider />
          {children}

          <WhatsAppFloating
            phoneNumber="+96522282580"
            message="Hello, I need support"
          />
          <Toaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
