import * as React from 'react';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';

export default function WhyChooseSection() {
    const t = useTranslations('translations');
    const sectionRef = useRef<HTMLDivElement | null>(null);
    const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
    return (
        <section id="why" className=" py-16 sm:py-20 bg-slate-50">
            <div ref={sectionRef} className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="text-3xl font-semibold tracking-tight text-slate-900"
                    >
                        {t('landing.whyChooseTerhal')}
                    </motion.div>
                </div>

                <div className="mt-8 grid md:grid-cols-2 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.05 }}
                        className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mt-0.5" style={{ color: '#5E9EA6' }}><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>
                        <div>
                            <div className="text-sm font-medium text-slate-900">{t('landing.onePlatformTwoWaysToTravel')}</div>
                            <div className="text-sm text-slate-600">{t('landing.browseDealsOrRequestCustomTrip')}</div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
                        className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mt-0.5" style={{ color: '#5E9EA6' }}><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg>
                        <div>
                            <div className="text-sm font-medium text-slate-900">{t('landing.realReviewsRealConfidence')}</div>
                            <div className="text-sm text-slate-600">{t('landing.bookWithPeaceOfMind')}</div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
                        className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mt-0.5" style={{ color: '#5E9EA6' }}><path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path><path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1"></path></svg>
                        <div>
                            <div className="text-sm font-medium text-slate-900">{t('landing.directCommunication')}</div>
                            <div className="text-sm text-slate-600">{t('landing.chatWithAgenciesBeforeBooking')}</div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
                        className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 mt-0.5" style={{ color: '#5E9EA6' }}><line x1="10" x2="14" y1="2" y2="2"></line><line x1="12" x2="15" y1="14" y2="11"></line><circle cx="12" cy="14" r="8"></circle></svg>
                        <div>
                            <div className="text-sm font-medium text-slate-900">{t('landing.fastAndTransparent')}</div>
                            <div className="text-sm text-slate-600">{t('landing.getMultipleProposalsInHours')}</div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}


