"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Sheet, SheetContent, SheetTrigger } from "@/components/common/sheet";
import { isAuthenticated as checkIsAuthenticated } from "@/utils/authUtils";
import { LogOut } from "lucide-react";
import useAuthStore from "@/store/authStore";
import { useQueryClient } from "@tanstack/react-query";

export default function TopBar() {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();
    const t = useTranslations('translations');
    const sectionRef = useRef<HTMLDivElement | null>(null);
    const isInView = useInView(sectionRef, { once: true, margin: '0px' });
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const queryClient = useQueryClient();

    const getLocaleHref = (targetLocale: string) => {
        // Fallback to base locale route if pathname is not available
        if (!pathname) return `/${targetLocale}`;
        // Replace the leading locale segment with the target locale
        return pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${targetLocale}`);
    };
    const [userRole, setUserRole] = useState('')
    const getUserRedirectPath = (isLoggedIn: boolean, userRole?: string) => {
        if (!isLoggedIn) return '/agency-sign-in';
        if (userRole === 'admin' || userRole === 'agency') return '/panel/offers';
        return '/offers';
    };
    //============================================= avoid app crash ===================== 


    // Load auth state AFTER hydration
    useEffect(() => {
        try {
            const isAdmin = typeof window !== 'undefined' && localStorage.getItem('role') === 'admin';
            const isAgency = typeof window !== 'undefined' && localStorage.getItem('role') === 'agency';
            setIsLoggedIn(checkIsAuthenticated());
            const logged = checkIsAuthenticated();


            setIsLoggedIn(!!logged);
            if (isAdmin) {
                setUserRole('admin')
            }
            if (isAgency) {
                setUserRole('agency')
            }
            if (!isAdmin && !isAgency) {
                setUserRole('user')
            }
        } catch (e) {
            setIsLoggedIn(false);
            setUserRole("user");
        }
    }, []);

    const handleLogout = () => {
        localStorage.clear()
        sessionStorage.clear()
        useAuthStore.getState().setUserId(null);
        useAuthStore.getState().setPhoneNumber("");
        setIsLoggedIn(false);
        setUserRole("user");
        router.push("/");
    };
    //============================================= avoid app crash ===================== 

    const navigateToSection = (sectionId: string) => {
        setIsSheetOpen(false);
        const landingPath = `/${locale}`;
        if (pathname === landingPath || pathname === `${landingPath}/`) {
            requestAnimationFrame(() => {
                const el = document.getElementById(sectionId);
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                    window.location.hash = sectionId;
                }
            });
        } else {
            router.push(`${landingPath}#${sectionId}`);
        }
    };
    return (
        <header className="w-full ">
            <div ref={sectionRef} className="w-full xl:w-[90%] mx-auto px-4 sm:px-8">
                <motion.div
                    initial="hidden"
                    animate={isInView ? "visible" : "hidden"}
                    variants={{
                        hidden: { opacity: 0, y: 18 },
                        visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut', staggerChildren: 0.08 } },
                    }}
                    className="flex items-center justify-between gap-6 py-4"
                >
                    <motion.div
                        variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
                    >
                        <Link href={`/${locale}`}>
                            <Image
                                src="/images/logo.svg"
                                alt="logo"
                                width={200}
                                height={100}
                                className="object-cover"
                            />
                        </Link>
                    </motion.div>
                    <nav className="hidden md:flex items-center gap-5">
                        <motion.a variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} href={`/${locale}#how`} className="text-sm font-normal text-slate-600 hover:text-slate-900 transition-colors">{t('landing.howItWorks')}</motion.a>
                        <motion.a variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} href={`/${locale}#why`} className="text-sm font-normal text-slate-600 hover:text-slate-900 transition-colors">{t('landing.whyTerhal')}</motion.a>
                        <motion.a variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} href={`/${locale}#faq`} className="text-sm font-normal text-slate-600 hover:text-slate-900 transition-colors">{t('landing.faq')}</motion.a>
                        <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} className="w-fit flex justify-start items-center gap-3">
                            {(!isLoggedIn || (isLoggedIn && userRole == 'admin')) && <Link href={`/${locale}/sign-in`} className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50 hover:ring-slate-300 transition-all">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
                                {isLoggedIn ? t('rootLayout.panel_link') : t('landing.signIn')}
                            </Link>}
                            {/* agency login button */}
                            {(!isLoggedIn || (isLoggedIn && userRole == 'agency')) && <Link
                                href={`/${locale}${isLoggedIn ? '/panel/offers' : '/agency-sign-in'}`}
                                onClick={() => setIsSheetOpen(false)}
                                className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50 hover:ring-slate-300 transition-all sm:my-2 xl:my-0 xl:ml-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
                                {isLoggedIn ? t('rootLayout.panel_link') : t('landing.agencySignIn')}
                            </Link>}
                            {isLoggedIn && <button
                                onClick={() => {
                                    handleLogout()
                                    queryClient.clear();
                                }}
                                className="px-3 py-2 mx-2 rounded-md  text-base inline-flex items-center justify-center font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50"
                            >
                                <LogOut />
                            </button>}
                        </motion.div>
                        <motion.a variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }} href={`/${locale}#download`} className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-white shadow-sm ring-1 ring-slate-900/10 hover:brightness-110 transition-colors" style={{ backgroundColor: '#5E9EA6' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"></rect><path d="M12 18h.01"></path></svg>
                            {t('landing.getTheApp')}
                        </motion.a>
                    </nav>
                    <motion.div className="flex items-center gap-4" variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
                        {locale === "en" ? (
                            <Link
                                href={getLocaleHref("ar")}
                                className="text-lg Arabic-Medium  transition-colors hidden sm:inline bg-primary-400 hover:bg-slate-300 font-bold text-white px-3 py-1 rounded-md"
                            >
                                العربية
                            </Link>
                        ) : (
                            <Link
                                href={getLocaleHref("en")}
                                className="text-lg Arabic-Medium  transition-colors hidden sm:inline bg-primary-400 hover:bg-slate-300 font-bold text-white px-3 py-1 rounded-md"
                            >
                                English
                            </Link>
                        )}
                        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                            <SheetTrigger asChild>
                                <button className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-md ring-1 ring-slate-900/10 hover:bg-slate-50 transition-colors" aria-label="Open menu">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-slate-700"><path d="M4 12h16"></path><path d="M4 18h16"></path><path d="M4 6h16"></path></svg>
                                </button>
                            </SheetTrigger>
                            <SheetContent side={locale === "ar" ? "left" : "right"} className="p-0 bg-white">
                                <div className="flex items-center justify-between px-5 py-4 border-b">
                                    <Link href={`/${locale}`} className="inline-flex items-center" aria-label="Home">
                                        <Image src="/images/logo.svg" alt="logo" width={140} height={70} className="object-cover" />
                                    </Link>
                                </div>
                                <nav className="flex flex-col gap-1 p-4">
                                    <a
                                        href={`/${locale}#how`}
                                        onClick={(e) => { e.preventDefault(); navigateToSection('how'); }}
                                        className="rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        {t('landing.howItWorks')}
                                    </a>
                                    <a
                                        href={`/${locale}#why`}
                                        onClick={(e) => { e.preventDefault(); navigateToSection('why'); }}
                                        className="rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        {t('landing.whyTerhal')}
                                    </a>
                                    <a
                                        href={`/${locale}#faq`}
                                        onClick={(e) => { e.preventDefault(); navigateToSection('faq'); }}
                                        className="rounded-md px-3 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        {t('landing.faq')}
                                    </a>
                                    <div className="h-px my-2 bg-slate-200" />
                                    {/* login button */}
                                    {/* login button */}
                                    {(!isLoggedIn || (isLoggedIn && userRole == 'admin')) && <Link
                                        href={`/${locale}${getUserRedirectPath(isLoggedIn, userRole)}`}
                                        onClick={() => setIsSheetOpen(false)}
                                        className="rounded-md px-3 py-2 text-base inline-flex items-center justify-center font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50"
                                    >
                                        {isLoggedIn ? t('rootLayout.panel_link') : t('landing.signIn')}
                                    </Link>}

                                    {/* agency login button */}
                                    {(!isLoggedIn || (isLoggedIn && userRole == 'agency')) &&
                                        <Link
                                            href={`/${locale}/agency-sign-in`}
                                            onClick={() => setIsSheetOpen(false)}
                                            className="mt-2 rounded-md px-3 py-2 text-base inline-flex items-center justify-center font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50"
                                        >
                                            {isLoggedIn ? t('rootLayout.panel_link') : t('landing.agencySignIn')}
                                        </Link>}

                                    {isLoggedIn && <button
                                        onClick={() => {
                                            setIsSheetOpen(false)
                                            sessionStorage.clear()
                                            localStorage.clear()
                                            useAuthStore.getState().setUserId(null);
                                            useAuthStore.getState().setPhoneNumber("");
                                            queryClient.clear();
                                            router.push(`/${locale}/sign-in`);
                                        }}
                                        className="mt-2 rounded-md px-3 py-2 text-base inline-flex items-center justify-center font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:bg-slate-50"
                                    >
                                        <LogOut />
                                    </button>}

                                    <a
                                        href={`/${locale}#download`}
                                        onClick={(e) => { e.preventDefault(); navigateToSection('download'); }}
                                        className="mt-1 inline-flex items-center justify-center rounded-md px-3 py-2 text-base font-medium text-white shadow-sm ring-1 ring-slate-900/10 hover:brightness-110"
                                        style={{ backgroundColor: '#5E9EA6' }}
                                    >
                                        {t('landing.getTheApp')}
                                    </a>
                                    <div className="h-px my-2 bg-slate-200" />
                                    <div className="flex items-center gap-3 px-3 py-1">
                                        {locale === "en" ? (
                                            <Link
                                                href={getLocaleHref("ar")}
                                                onClick={() => setIsSheetOpen(false)}
                                                className="text-sm Arabic-Medium font-normal text-slate-600 hover:text-slate-900"
                                            >
                                                العربية
                                            </Link>
                                        ) : (
                                            <Link
                                                href={getLocaleHref("en")}
                                                onClick={() => setIsSheetOpen(false)}
                                                className="text-sm Arabic-Medium font-normal text-slate-600 hover:text-slate-900"
                                            >
                                                English
                                            </Link>
                                        )}
                                    </div>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </motion.div>
                </motion.div>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
        </header>
    );
}


