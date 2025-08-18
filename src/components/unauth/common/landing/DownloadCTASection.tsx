import * as React from 'react';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';

export default function DownloadCTASection() {
    const t = useTranslations('translations');
    const sectionRef = useRef<HTMLDivElement | null>(null);
    const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

    return (
        <section id="download" className="py-16 sm:py-20 bg-slate-50">
            <div ref={sectionRef} className="container mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm"
                >
                    <div className="grid lg:grid-cols-2 gap-6 items-center">
                        <div>
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ duration: 0.45, ease: 'easeOut' }}
                                className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900"
                            >
                                {t('landing.yourNextAdventureIsWaiting')}
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ duration: 0.45, ease: 'easeOut', delay: 0.08 }}
                                className="mt-2 text-sm text-slate-600"
                            >
                                {t('landing.whetherYouWantAReadyMadePackageOrATripDesignedJustForYouTerhalMakesItHappen')}
                            </motion.div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
                            <motion.a
                                initial={{ opacity: 0, y: 10 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ duration: 0.45, delay: 0.1 }}
                                href="https://apps.apple.com/us/app/terhal-app/id6739495942"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-sm ring-1 ring-slate-900/10 hover:brightness-110 transition-all"
                                style={{ backgroundColor: '#5E9EA6' }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12 6.528V3a1 1 0 0 1 1-1h0"></path><path d="M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21"></path></svg>
                                {t('landing.downloadOnTheAppStore')}
                            </motion.a>
                            <motion.a
                                initial={{ opacity: 0, y: 10 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ duration: 0.45, delay: 0.16 }}
                                href="https://play.google.com/store/apps/details?id=com.terhalapp"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:ring-slate-300 hover:bg-slate-50 transition-all"
                                style={{}}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>
                                {t('landing.getItOnGooglePlay')}
                            </motion.a>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}


