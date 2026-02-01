import { fileURLToPath } from 'node:url';

import withBundleAnalyzer from '@next/bundle-analyzer';
import { withSentryConfig } from '@sentry/nextjs';
import createJiti from 'jiti';
import withNextIntl from 'next-intl/plugin';

const jiti = createJiti(fileURLToPath(import.meta.url));
jiti('./src/libs/Env');

const withNextIntlConfig = withNextIntl('./src/libs/i18n.ts');

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = bundleAnalyzer(
  withNextIntlConfig({
    eslint: {
      dirs: ['.'],
    },
    poweredByHeader: false,
    reactStrictMode: true,
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: '**', // (ملاحظة: ده ممكن يبقى غير مدعوم في بعض نسخ Next)
          port: '',
          pathname: '/**',
        },
      ],
      domains: [], // keep empty when using wildcard
    },

  webpack(config) {
  // Grab the existing rule that handles SVG imports
  const fileLoaderRule = config.module.rules.find((rule) => rule.test?.test?.('.svg'));

  config.module.rules.push(
    // Reapply the existing rule, but only for svg imports ending in ?url
    {
      ...fileLoaderRule,
      test: /\.svg$/i,
      resourceQuery: /url/, // *.svg?url
    },
    // Convert all other *.svg imports to React components
    {
      test: /\.svg$/i,
      issuer: fileLoaderRule.issuer,
      resourceQuery: {
        not: [...fileLoaderRule.resourceQuery.not, /url/],
      }, // exclude if *.svg?url
      use: [
        {
          loader: '@svgr/webpack',
          options: {
            svgrConfigFile: false,
            svgo: false,
          },
        },
      ],
    }
  );

  // Modify the file loader rule to ignore *.svg, since we have it handled now.
  fileLoaderRule.exclude = /\.svg$/i;

  return config;
},


    serverExternalPackages: ['@electric-sql/pglite'],
  })
);

export default withSentryConfig(
  nextConfig,

  // 2) Sentry Webpack Plugin Options (upload sourcemaps)
  {
    org: 'terhal',
    project: 'frontend',
    authToken: process.env.SENTRY_AUTH_TOKEN, 
    silent: !process.env.CI,
  },

  // 3) Sentry Next.js Options
  {
    silent: !process.env.CI,
    widenClientFileUpload: true,
    tunnelRoute: '/monitoring',
    automaticVercelMonitors: true,
    //  treeshake/removeDebugLogging
    disableLogger: true,
  }
);
