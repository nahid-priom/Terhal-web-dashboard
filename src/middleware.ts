import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_FILE = /\.(.*)$/;

export function middleware(req:NextRequest) {
  const { nextUrl: url, headers } = req;
  const pathname = url.pathname;

  // Skip middleware for public files
  if (PUBLIC_FILE.test(pathname)) {
    return NextResponse.next();
  }

  // Check if the pathname includes a locale
  const locale = url.locale || 'en'; // fallback to 'en' if locale is not found

  if (pathname.startsWith('/_next') || pathname.startsWith(`/${locale}`)) {
    return NextResponse.next();
  }

  // Redirect to the default locale or the detected one
  const detectedLocale = headers.get('accept-language')?.split(',')[0]?.split('-')[0] || 'en';
  return NextResponse.redirect(new URL(`/${detectedLocale}${pathname}`, req.url));
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
