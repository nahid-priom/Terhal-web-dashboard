import { useTranslations } from 'next-intl';

export default function HowItWorksSection() {
    const t = useTranslations('translations');
    return (
        <section id="how" className="container mx-auto sm:py-20 pt-16 pb-16">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <div className="text-3xl font-semibold tracking-tight text-slate-900" style={{ animation: 'slideUp .6s ease-out both' }}>{t('landing.howTerhalWorks')}</div>
                    <div className="mt-2 text-slate-600 text-base" style={{ animation: 'fadeIn .6s ease-out both', animationDelay: '.1s' as unknown as string }}>{t('landing.howTerhalWorksDescription')}</div>
                </div>

                <div className="mt-10 grid lg:grid-cols-2 gap-8">
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"></path><path d="M15 5.764v15"></path><path d="M9 3.236v15"></path></svg>
                            <div className="text-xl font-semibold tracking-tight text-slate-900">{t('landing.forTravelers')}</div>
                        </div>
                        <ul className="mt-4 space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M20 6 9 17l-5-5" /></svg>
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{t('landing.browseBook')}</div>
                                    <div className="text-sm text-slate-600">{t('landing.exploreCuratedPackages')}</div>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"></path><path d="m21.854 2.147-10.94 10.939"></path></svg>
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{t('landing.requestTrip')}</div>
                                    <div className="text-sm text-slate-600">{t('landing.shareDreamTripDetails')}</div>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M3 3h18v18H3z" opacity="0" /><path d="M2 12h20" /><path d="M12 2a10 10 0 0 0 0 20" /><path d="M12 2a10 10 0 0 1 0 20" /></svg>
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{t('landing.compareChoose')}</div>
                                    <div className="text-sm text-slate-600">{t('landing.reviewMultipleOffers')}</div>
                                </div>
                            </li>
                        </ul>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path><path d="M10 6h4"></path><path d="M10 10h4"></path><path d="M10 14h4"></path><path d="M10 18h4"></path></svg>
                            <div className="text-xl font-semibold tracking-tight text-slate-900">{t('landing.forAgencies')}</div>
                        </div>
                        <ul className="mt-4 space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M3 12h.01" /><path d="M3 18h.01" /><path d="M3 6h.01" /><path d="M8 12h13" /><path d="M8 18h13" /><path d="M8 6h13" /></svg>
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{t('landing.listYourPackages')}</div>
                                    <div className="text-sm text-slate-600">{t('landing.reachThousandsOfTravelers')}</div>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{t('landing.respondToRequests')}</div>
                                    <div className="text-sm text-slate-600">{t('landing.submitProposals')}</div>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" style={{ color: '#5E9EA6' }}><path d="M16 7h6v6"></path><path d="m22 7-8.5 8.5-5-5L2 17"></path></svg>
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{t('landing.growYourSales')}</div>
                                    <div className="text-sm text-slate-600">{t('landing.buildTrust')}</div>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-8">
                    <a href="#download" className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-sm ring-1 ring-slate-900/10 hover:brightness-110 transition-colors" style={{ backgroundColor: '#5E9EA6' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path></svg>
                        {t('landing.getTheApp')} &amp; {t('landing.startToday')}
                    </a>
                </div>
            </div>
        </section>
    );
}


