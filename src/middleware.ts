import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';

import { AppConfig } from './utils/AppConfig';

// Set up `next-intl` middleware for handling localization
const intlMiddleware = createMiddleware({
  locales: AppConfig.locales,
  localePrefix: AppConfig.localePrefix,
  defaultLocale: AppConfig.defaultLocale,
  localeDetection: true,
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
  // Replace with your own authentication logic
  // Example: check for a valid (center) token in cookies
  const token = request.cookies.get('authToken')?.value;
  return !!token;
};

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    return;
  }

  if (isProtectedRoute(pathname)) {
    if (!isAuthenticated(request)) {
      const locale = pathname.match(/(\/.*)\/panel/)?.at(1) ?? '';
      const signInUrl = new URL(`${locale}/sign-in`, request.url);
      return Response.redirect(signInUrl.toString());
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!.+\\.[\\w]+$|_next|monitoring).*)',
    '/',
    '/(api|trpc)(.*)',
  ],
};