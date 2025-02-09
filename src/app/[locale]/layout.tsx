import '@/styles/global.css';

import type { Metadata } from 'next';
import Head from 'next/head';
import { NextIntlClientProvider, useMessages } from 'next-intl';
import { unstable_setRequestLocale } from 'next-intl/server';

import { Toaster } from '@/components/common/toaster';
import { AppConfig } from '@/utils/AppConfig';

export const metadata: Metadata = {
  title: 'Terhal',
  icons: [
    {
      rel: 'apple-touch-icon',
      url: '/apple-touch-icon.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      url: '/favicon-32x32.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      url: '/favicon-16x16.png',
    },
    {
      rel: 'icon',
      url: '/favicon.ico',
    },
  ],
};

export function generateStaticParams() {
  return AppConfig.locales.map(locale => ({ locale }));
}

export default function RootLayout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  unstable_setRequestLocale(props.params.locale);
  const messages = useMessages();

  return (
    <html lang={props.params.locale} dir={props.params.locale === 'ar' ? 'rtl' : 'ltr'}>
      <Head>
        <title>Terhal</title>
        <meta name="description" content="Terhal" />
      </Head>
      <body suppressHydrationWarning>
        <NextIntlClientProvider
          locale={props.params.locale}
          messages={messages}
        >
          {props.children}
        </NextIntlClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
