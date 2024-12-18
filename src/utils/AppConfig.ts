import type { LocalePrefix } from 'node_modules/next-intl/dist/types/src/routing/types';

const localePrefix: LocalePrefix = 'always';

// FIXME: Update this configuration file based on your project information
export const AppConfig = {
  name: 'Nextjs Starter',
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix,
  baseURL: process.env.NEXT_PUBLIC_API_URL, // Use environment variables
  requestTimeOut: 1000000, // 10-second timeout
};
