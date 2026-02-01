import * as Sentry from '@sentry/nextjs';
import * as Spotlight from '@spotlightjs/spotlight';

const appEnv = process.env.NEXT_PUBLIC_APP_ENV; // dev | stg | prod

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  //  differentiate environments
  environment: appEnv,
  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Tracing: keep high in dev/stg, lower in prod
  tracesSampleRate: appEnv === 'prod' ? 0.1 : 1,

  debug: false,

  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: appEnv === 'prod' ? 0.05 : 0.1,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
});

if (process.env.NODE_ENV === 'development') {
  Spotlight.init();
}
