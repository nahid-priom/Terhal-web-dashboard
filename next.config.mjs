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
export default withSentryConfig(
	bundleAnalyzer(
		withNextIntlConfig({
			eslint: {
				dirs: ["."],
			},
			poweredByHeader: false,
			reactStrictMode: true,
            images: {
                remotePatterns: [
                    {
                        protocol: "https",
                        hostname: "fra1.digitaloceanspaces.com",
                        port: "",
                        pathname: "/terhal/**", // Allow any images under the /images/ path
                    },
                    {
                        protocol: "https",
                        hostname: "picsum.photos",
                        port: "",
                        pathname: "/**",
                    },
                    {
                        protocol: "https",
                        hostname: "i.picsum.photos",
                        port: "",
                        pathname: "/**",
                    },
                    {
                        protocol: "https",
                        hostname: "cdn.prod.website-files.com",
                        port: "",
                        pathname: "/**",
                    },
                    {
                        protocol: "https",
                        hostname: "www.logo-designer.co",
                        port: "",
                        pathname: "/**",
                    },
                ],
                domains: ["fra1.digitaloceanspaces.com", "picsum.photos", "i.picsum.photos", "cdn.prod.website-files.com", "www.logo-designer.co"],
            },

			webpack(config) {
				// Grab the existing rule that handles SVG imports
				const fileLoaderRule = config.module.rules.find((rule) =>
					rule.test?.test?.(".svg")
				);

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
								loader: "@svgr/webpack",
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

			serverExternalPackages: ["@electric-sql/pglite"],
		})
	),
	{
		// For all available options, see:
		// https://github.com/getsentry/sentry-webpack-plugin#options
		// FIXME: Add your Sentry organization and project names
		org: "nextjs-template",
		project: "nextjs-template",

		// Only print logs for uploading source maps in CI
		silent: !process.env.CI,

		// For all available options, see:
		// https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

		// Upload a larger set of source maps for prettier stack traces (increases build time)
		widenClientFileUpload: true,

		// Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
		// This can increase your server load as well as your hosting bill.
		// Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
		// side errors will fail.
		tunnelRoute: "/monitoring",

		// Hides source maps from generated client bundles
		hideSourceMaps: true,

		// Automatically tree-shake Sentry logger statements to reduce bundle size
		disableLogger: true,

		// Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
		// See the following for more information:
		// https://docs.sentry.io/product/crons/
		// https://vercel.com/docs/cron-jobs
		automaticVercelMonitors: true,

		// Disable Sentry telemetry
		telemetry: false,
	}
);
