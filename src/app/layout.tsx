import '@/styles/global.css';
import { getLocale } from 'next-intl/server';
import { AppConfig } from '@/utils/AppConfig';

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const locale = await getLocale().catch(() => AppConfig.defaultLocale);
    const dir = locale === 'ar' ? 'rtl' : 'ltr';

    return (
        <html lang={locale} dir={dir}>
            <head>
                <link rel="preload" href="/fonts/en/GOTHAM-LIGHT.woff" as="font" type="font/woff" crossOrigin="anonymous" />
                <link rel="preload" href="/fonts/en/GOTHAM-MEDIUM.woff" as="font" type="font/woff" crossOrigin="anonymous" />
                <link rel="preload" href="/fonts/en/GOTHAM-BOLD.woff" as="font" type="font/woff" crossOrigin="anonymous" />
                <link rel="preload" href="/fonts/ar/GE_SS_Two_Light.woff" as="font" type="font/woff" crossOrigin="anonymous" />
                <link rel="preload" href="/fonts/ar/GE_SS_Two_Medium.woff" as="font" type="font/woff" crossOrigin="anonymous" />
                <link rel="preload" href="/fonts/ar/GE_SS_Two_Bold.woff" as="font" type="font/woff" crossOrigin="anonymous" />
            </head>
            <body>
                {children}
            </body>
        </html>
    );
}
