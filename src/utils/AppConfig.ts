import type { LocalePrefix } from 'next-intl/routing';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Application configuration interface
 */
interface AppConfigType {
  name: string;
  locales: readonly string[];
  defaultLocale: string;
  localePrefix: LocalePrefix;
  baseURL: string;
  requestTimeOut: number;
}

// ============================================================================
// ENVIRONMENT VALIDATION
// ============================================================================

/**
 * Validate required environment variables
 */
const validateEnvironment = (): void => {
  const requiredEnvVars = ['NEXT_PUBLIC_API_URL'] as const;

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      console.warn(
        `Warning: Missing required environment variable: ${envVar}. Using fallback value instead.`
      );
    }
  }
};

// ============================================================================
// CONFIGURATION CONSTANTS
// ============================================================================

const localePrefix: LocalePrefix = 'always';

// ✅ Fallback base URL if not defined in environment
const fallbackBaseURL = 'https://develop-api.terhal.app';

/**
 * Application configuration object
 * Contains all app-wide settings and constants
 */
export const AppConfig: AppConfigType = {
  name: 'Nextjs Starter',
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  localePrefix,
  baseURL: process.env.NEXT_PUBLIC_API_URL || fallbackBaseURL,
  requestTimeOut: 40000, // 40 seconds
};

// ============================================================================
// VALIDATION
// ============================================================================

// Validate environment variables in development
if (process.env.NODE_ENV === 'development') {
  try {
    validateEnvironment();
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';
    console.warn('Environment validation failed:', errorMessage);
    console.warn(
      'Please set up your .env.local file with required environment variables'
    );
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if a locale is supported
 * @param locale - Locale to check
 * @returns boolean indicating if locale is supported
 */
export const isSupportedLocale = (locale: string): boolean => {
  return AppConfig.locales.includes(locale);
};

/**
 * Get the default locale
 * @returns Default locale string
 */
export const getDefaultLocale = (): string => {
  return AppConfig.defaultLocale;
};

/**
 * Get all supported locales
 * @returns Array of supported locales
 */
export const getSupportedLocales = (): readonly string[] => {
  return AppConfig.locales;
};
