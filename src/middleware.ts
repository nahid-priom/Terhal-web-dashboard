import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';

import { AppConfig } from './utils/AppConfig';

// Set up `next-intl` middleware for handling localization
const intlMiddleware = createMiddleware({
  locales: AppConfig.locales,
  localePrefix: AppConfig.localePrefix,
  defaultLocale: AppConfig.defaultLocale,
});

// Define protected routes (e.g., requiring authentication)
const protectedRoutes = ['/panel(.*)', '/:locale/panel(.*)'];

// Custom function to check if a route is protected
const isProtectedRoute = (pathname: string) => {
  return protectedRoutes.some(route =>
    new RegExp(`^${route}$`).test(pathname),
  );
};

// Custom function to check if user is authenticated
const isAuthenticated = (request: NextRequest) => {
  // Check a lightweight cookie set on client login. This avoids reading localStorage on server.
  const token = request.cookies.get('authToken')?.value;
  return !!token;
};

export default function middleware(
  request: NextRequest,
  // event: NextFetchEvent
) {
  // If visiting root or sign-in and already authenticated, redirect immediately to panel to avoid flash
  const { pathname, origin } = request.nextUrl;
  const localeFromRoot = pathname.match(/^\/(en|ar)(?:\/$|$)/)?.[1];
  const visitingSignIn = /^\/(en|ar)\/sign-in\/?$/.test(pathname);
  const visitingRootLocale = /^\/(en|ar)\/?$/.test(pathname);

  if ((visitingRootLocale || visitingSignIn) && isAuthenticated(request)) {
    const locale = localeFromRoot ?? AppConfig.defaultLocale;
    const redirectUrl = new URL(`/${locale}/panel/offers`, origin);
    return Response.redirect(redirectUrl);
  }
  // Check if the request is for a protected route
  if (isProtectedRoute(request.nextUrl.pathname)) {
    if (!isAuthenticated(request)) {
      const locale
				= request.nextUrl.pathname.match(/(\/.*)\/panel/)?.at(1) ?? '';
      const signInUrl = new URL(`${locale}/sign-in`, request.url);

      // Redirect to sign-in if the user is not authenticated
      return Response.redirect(signInUrl.toString());
    }
  }

  // If the route does not require authentication, just run the intl middleware
  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next|monitoring).*)', '/', '/(api|trpc)(.*)'], // Also exclude tunnelRoute used in Sentry from the matcher
};
