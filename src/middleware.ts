import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_FILE = /\.(.*)$/;
const SUPPORTED_LOCALES = ['en', 'es', 'fr']; // Define supported locales here
const DEFAULT_LOCALE = 'en'; // Set your default locale

export function middleware(req: NextRequest) {
  const { nextUrl: url, headers } = req;
  const pathname = url.pathname;

  // Skip middleware for public files and assets
  if (PUBLIC_FILE.test(pathname)) {
    return NextResponse.next();
  }

  // Extract the first part of the path as a potential locale
  const pathParts = pathname.split('/');
  const pathLocale = pathParts[1]; // Locale would be the first part of the path

  // Check if the pathLocale is supported
  if (!SUPPORTED_LOCALES.includes(pathLocale)) {
    // If locale is not supported, determine a fallback locale
    const detectedLocale = headers.get('accept-language')?.split(',')[0]?.split('-')[0] || DEFAULT_LOCALE;
    const localeToUse = SUPPORTED_LOCALES.includes(detectedLocale) ? detectedLocale : DEFAULT_LOCALE;

    // Rewrite URL to include the fallback locale
    const rewriteUrl = new URL(`/${localeToUse}${pathname}`, req.url);
    return NextResponse.rewrite(rewriteUrl);
  }

  // If the path already includes a supported locale, continue as usual
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|locale).*)'],
};
