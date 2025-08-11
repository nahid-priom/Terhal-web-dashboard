import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

export default function TopBar() {
    const locale = useLocale();
    const pathname = usePathname();
    const t = useTranslations('translations');
    const getLocaleHref = (targetLocale: string) => {
        // Fallback to base locale route if pathname is not available
        if (!pathname) return `/${targetLocale}`;
        // Replace the leading locale segment with the target locale
        return pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${targetLocale}`);
    };
    return (
        <header className="w-full">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between gap-6 py-4">
                    <a style={{ animation: 'fadeIn .6s ease-out both' }}>
                        <Link href={`/${locale}`}>
                            <Image
                                src="/images/logo.svg"
                                alt="logo"
                                width={200}
                                height={100}
                                className="object-cover"
                            />
                        </Link>
                    </a>
                    <nav className="hidden md:flex items-center gap-7">
                        <a href="#how" className="text-sm font-normal text-slate-600 hover:text-slate-900 transition-colors">{t('landing.howItWorks')}</a>
                        <a href="#why" className="text-sm font-normal text-slate-600 hover:text-slate-900 transition-colors">{t('landing.whyTerhal')}</a>
                        <a href="#faq" className="text-sm font-normal text-slate-600 hover:text-slate-900 transition-colors">{t('landing.faq')}</a>
                        <a href="#signin" className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50 hover:ring-slate-300 transition-all">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
                            {t('landing.signIn')}
                        </a>
                        <a href="#download" className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-white shadow-sm ring-1 ring-slate-900/10 hover:brightness-110 transition-colors" style={{ backgroundColor: '#5E9EA6' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"></rect><path d="M12 18h.01"></path></svg>
                            {t('landing.getTheApp')}
                        </a>
                    </nav>
                    <div className="flex items-center gap-4">
                        <Link
                            href={getLocaleHref("en")}
                            className={`text-sm Arabic-Medium font-normal transition-colors hidden sm:inline ${locale === "en" ? "text-slate-900" : "text-slate-600 hover:text-slate-900"}`}
                            aria-current={locale === "en" ? "true" : undefined}
                        >
                            English
                        </Link>
                        <span className="hidden sm:inline text-slate-400">|</span>
                        <Link
                            href={getLocaleHref("ar")}
                            className={`text-sm Arabic-Medium font-normal  transition-colors hidden sm:inline ${locale === "ar" ? "text-slate-900" : "text-slate-600 hover:text-slate-900"}`}
                            aria-current={locale === "ar" ? "true" : undefined}
                        >
                            العربية
                        </Link>
                        <button className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-md ring-1 ring-slate-900/10 hover:bg-slate-50 transition-colors" aria-label="Open menu">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-slate-700"><path d="M4 12h16"></path><path d="M4 18h16"></path><path d="M4 6h16"></path></svg>
                        </button>
                    </div>
                </div>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
        </header>
    );
}


