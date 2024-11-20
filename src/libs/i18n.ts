import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';

import { AppConfig } from '@/utils/AppConfig';

export default getRequestConfig(async ({ locale }) => {
  if (!AppConfig.locales.includes(locale)) {
    notFound();
  }

  return {
    messages: (await import(`../locales/${locale}/common.json`)).default,
  };
});
