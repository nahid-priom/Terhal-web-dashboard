import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';

import { AppConfig } from '@/utils/AppConfig';

export default getRequestConfig(async ({ requestLocale }) => {
  // This function gets called on every request
  const locale = await requestLocale;
  
  // Validate that the incoming `locale` parameter is valid
  if (!locale || !AppConfig.locales.includes(locale as any)) {
    notFound();
  }

  try {
    const messages = (await import(`../locales/${locale}/common.json`)).default;
    
    return {
      locale,
      messages,
      timeZone: 'Asia/Kuwait',
    };
  } catch (error) {
    console.error(`Failed to load messages for locale: ${locale}`, error);
    notFound();
  }
});
