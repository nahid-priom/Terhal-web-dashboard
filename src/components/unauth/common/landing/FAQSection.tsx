import { useTranslations } from 'next-intl';

export default function FAQSection() {
    const t = useTranslations('translations');
    return (
        <section id="faq" className="py-16 sm:py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <div className="text-3xl font-semibold tracking-tight text-slate-900">{t('landing.frequentlyAskedQuestions')}</div>
                </div>

                <div className="mt-8 grid gap-4 max-w-3xl">
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="text-sm font-medium text-slate-900">{t('landing.canIUseTerhalForBothReadyMadeAndCustomTrips')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.yesYouCanBrowsePackagesOrSubmitARequestForATailoredProposal')}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="text-sm font-medium text-slate-900">{t('landing.howDoAgenciesSubmitProposals')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.agenciesGetNotifiedWhenATravelerPostsARequestAndCanRespondDirectlyInTheApp')}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="text-sm font-medium text-slate-900">{t('landing.isItFreeToPostATravelRequest')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.yesPostingIsFreeForTravelers')}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="text-sm font-medium text-slate-900">{t('landing.doINeedAnAccountToUseTerhal')}</div>
                        <div className="mt-1 text-sm text-slate-600">{t('landing.yesItHelpsUsPersonalizeYourExperienceAndConnectYouToAgenciesFaster')}</div>
                    </div>
                </div>
            </div>
        </section>
    );
}


