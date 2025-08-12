import Link from "next/link";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export default function FooterSection() {
    const locale = useLocale();
    const pathname = usePathname();
    const t = useTranslations('translations');
    const sectionRef = useRef<HTMLDivElement | null>(null);
    const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
    const getLocaleHref = (targetLocale: string) => {
        // Fallback to base locale route if pathname is not available
        if (!pathname) return `/${targetLocale}`;
        // Replace the leading locale segment with the target locale
        return pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${targetLocale}`);
    };
    return (
        <footer className="pt-10 pb-12">
            <div ref={sectionRef} className="container mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="grid md:grid-cols-2 gap-8 items-start"
                >
                    <div>
                        <div className="flex items-center gap-3">
                            <Link href={`/${locale}`}>
                                <img
                                    src="/images/logo.svg"
                                    alt="logo"
                                    className="object-cover"
                                    width={200}
                                    height={100}
                                />
                            </Link>
                        </div>
                        <div className="mt-3 text-sm text-slate-600 max-w-md">
                            {t('landing.yourNextAdventureIsWaiting')} {t('landing.whetherYouWantAReadyMadePackageOrATripDesignedJustForYouTerhalMakesItHappen')}
                        </div>
                        <div className="mt-5 flex items-center gap-3">
                            <a href="#" className="inline-flex items-center justify-center h-9 w-9 rounded-md ring-1 ring-slate-900/10 hover:bg-slate-50 transition-colors" aria-label="Twitter">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-slate-700"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
                            </a>
                            <a href="#" className="inline-flex items-center justify-center h-9 w-9 rounded-md ring-1 ring-slate-900/10 hover:bg-slate-50 transition-colors" aria-label="Instagram">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-slate-700"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
                            </a>
                            <a href="#" className="inline-flex items-center justify-center h-9 w-9 rounded-md ring-1 ring-slate-900/10 hover:bg-slate-50 transition-colors" aria-label="LinkedIn">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-slate-700"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect width="4" height="12" x="2" y="9"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                            </a>
                            <a href="#" className="inline-flex items-center justify-center h-9 w-9 rounded-md ring-1 ring-slate-900/10 hover:bg-slate-50 transition-colors" aria-label="Facebook">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4.5 h-4.5 text-slate-700"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                            </a>
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-8">
                        <div>
                            <div className="text-sm font-medium text-slate-900">{t('landing.quickLinks')}</div>
                            <ul className="mt-3 space-y-2">
                                <li><a href={`/${locale}#how`} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">{t('landing.howItWorks')}</a></li>
                                <li><a href={`/${locale}#why`} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">{t('landing.whyTerhal')}</a></li>
                                <li><a href={`/${locale}#faq`} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">{t('landing.faq')}</a></li>
                                <li>
                                    <Link href={`/${locale}/contact-us`} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                                        {t('landing.support.contactUs')}
                                    </Link>
                                </li>
                                <li>
                                    <Link href={`/${locale}/privacy-policy`} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                                        {t('landing.support.privacyPolicy')}
                                    </Link>
                                </li>
                                <li>
                                    <Link href={`/${locale}/terms-conditions`} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                                        {t('landing.support.termsOfService')}
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div>
                            <div className="text-sm font-medium text-slate-900">{t('landing.languages')}</div>
                            <div className="mt-3 flex items-center gap-3">
                                <a href={getLocaleHref("en")} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50">English</a>
                                <a href={getLocaleHref("ar")} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-normal text-slate-700 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50">العربية</a>
                            </div>
                            <div className="mt-5">
                                <div className="text-sm text-slate-600 mb-2">{t('landing.getTheApp')}</div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <a href="https://apps.apple.com/us/app/terhal-app/id6739495942" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-white shadow-sm ring-1 ring-slate-900/10 hover:brightness-110 transition-all" style={{ backgroundColor: '#5E9EA6' }}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M12 6.528V3a1 1 0 0 1 1-1h0"></path><path d="M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21"></path></svg>
                                        {t('landing.appStore')}

                                    </a>
                                    <a href="https://play.google.com/store/apps/details?id=com.terhalapp" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:ring-slate-300 hover:bg-slate-50 transition-all">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" style={{ color: '#5E9EA6' }}><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>
                                        {t('landing.googlePlay')}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
                    className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                    <div className="text-xs text-slate-500">© <span id="year">{new Date().getFullYear()}</span> Terhal. All rights reserved.</div>
                    <div className="flex items-center gap-4">
                        <a href="#" className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg>
                            support@terhal.app
                        </a>
                        <a href="#" className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>
                            terhal.app
                        </a>
                    </div>
                </motion.div>
            </div>
        </footer>
    );
}


