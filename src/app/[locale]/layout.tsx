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

  return (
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
  );
}
