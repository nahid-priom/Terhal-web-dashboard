import * as React from 'react';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';

export default function FAQSection() {
    const t = useTranslations('translations');
    const sectionRef = useRef<HTMLDivElement | null>(null);
    const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

    return (
        <section id="faq" className="py-16 sm:py-20">
            <div ref={sectionRef} className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="text-3xl font-semibold tracking-tight text-slate-900"
                    >
                        {t('landing.frequentlyAskedQuestions')}
                    </motion.div>
                </div>

                <div className="mt-8 grid gap-4 max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.05 }}
                        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="text-sm font-medium text-slate-900">{t('landing.canIUseTerhalForBothReadyMadeAndCustomTrips')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.yesYouCanBrowsePackagesOrSubmitARequestForATailoredProposal')}</div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
                        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="text-sm font-medium text-slate-900">{t('landing.howDoAgenciesSubmitProposals')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.agenciesGetNotifiedWhenATravelerPostsARequestAndCanRespondDirectlyInTheApp')}</div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
                        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="text-sm font-medium text-slate-900">{t('landing.isItFreeToPostATravelRequest')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.yesPostingIsFreeForTravelers')}</div>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
                        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="text-sm font-medium text-slate-900">{t('landing.doINeedAnAccountToUseTerhal')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.yesItHelpsUsPersonalizeYourExperienceAndConnectYouToAgenciesFaster')}</div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}


