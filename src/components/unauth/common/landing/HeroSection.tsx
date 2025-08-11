import { useTranslations } from 'next-intl';


export default function HeroSection() {
  const t = useTranslations('translations');
  return (
    <section className="container mx-auto relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="h-full w-full bg-white"></div>
      </div>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10 items-center py-16 sm:py-20 lg:py-28">
          <div className="">
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900"
              style={{ animation: 'slideUp .7s ease-out both' }}
            >
              {t('landing.titleLine1')}
            </h1>
            <p
              className="mt-5 text-base sm:text-lg leading-7 text-slate-600 max-w-2xl"
              style={{ animation: 'slideUp .7s ease-out both', animationDelay: '.1s' as unknown as string }}
            >
              {t('landing.description')}
            </p>
            <p
              className="mt-4 text-sm sm:text-base font-medium text-slate-900"
              style={{ animation: 'fadeIn .8s ease-out both', animationDelay: '.2s' as unknown as string }}
            >
              {t('landing.planCompareBook')}
            </p>
            <div
              className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              style={{ animation: 'fadeIn .8s ease-out both', animationDelay: '.25s' as unknown as string }}
            >
              <a
                href="https://apps.apple.com/us/app/terhal-app/id6739495942"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-sm ring-1 ring-slate-900/10 hover:brightness-110 transition-all"
                style={{ backgroundColor: '#5E9EA6' }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  data-lucide="apple"
                  className="lucide lucide-apple w-5 h-5"
                >
                  <path d="M12 6.528V3a1 1 0 0 1 1-1h0"></path>
                  <path d="M18.237 21A15 15 0 0 0 22 11a6 6 0 0 0-10-4.472A6 6 0 0 0 2 11a15.1 15.1 0 0 0 3.763 10 3 3 0 0 0 3.648.648 5.5 5.5 0 0 1 5.178 0A3 3 0 0 0 18.237 21"></path>
                </svg>
                <span className=""> {t('landing.downloadOnTheAppStore')}</span>
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=com.terhalapp"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-slate-900 bg-white ring-1 ring-slate-900/10 hover:ring-slate-300 hover:bg-slate-50 transition-all"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  data-lucide="play"
                  className="lucide lucide-play w-5 h-5"
                  style={{ color: '#5E9EA6' }}
                >
                  <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path>
                </svg>
                <span>{t('landing.getItOnGooglePlay')}</span>
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="relative mx-auto max-w-md">
              <div
                className="rounded-2xl ring-1 ring-slate-900/10 shadow-lg overflow-hidden bg-white"
                style={{ animation: 'slideUp .7s ease-out both', animationDelay: '.15s' as unknown as string }}
              >
                <div className="h-60 w-full flex items-center justify-center bg-gradient-to-br from-[#5E9EA6]/20 via-slate-100 to-white">
                  <div className="flex items-center gap-2 text-slate-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      data-lucide="map-pin"
                      className="lucide lucide-map-pin w-5 h-5"
                      style={{ color: '#5E9EA6' }}
                    >
                      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <span className="text-sm font-medium">{t('landing.discoverDestinations')}</span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      data-lucide="check-circle-2"
                      className="lucide lucide-check-circle-2 w-4 h-4"
                      style={{ color: '#5E9EA6' }}
                    >
                      <circle cx="12" cy="12" r="10"></circle>
                      <path d="m9 12 2 2 4-4"></path>
                    </svg>
                    {t('landing.verifiedAgencies')}
                  </div>
                  <div className="mt-3 text-lg font-semibold tracking-tight text-slate-900">{t('landing.handpickedPackages')}</div>
                  <div className="mt-1 text-sm text-slate-600">{t('landing.exploreCuratedTrips')}</div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="h-20 w-full rounded-md ring-1 ring-slate-900/10 overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=600&q=80"
                        alt="Beach resort"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="h-20 w-full rounded-md ring-1 ring-slate-900/10 overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1483683804023-6ccdb62f86ef?auto=format&fit=crop&w=600&q=80"
                        alt="City skyline"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="h-20 w-full rounded-md ring-1 ring-slate-900/10 overflow-hidden">
                      <img
                        src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&q=80"
                        alt="Mountain adventure"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -right-8 -bottom-8 hidden sm:block">
                <div
                  className="rounded-xl bg-white/80 backdrop-blur ring-1 ring-slate-900/10 shadow-md p-4 w-56"
                  style={{ animation: 'fadeIn .9s ease-out both', animationDelay: '.25s' as unknown as string }}
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      data-lucide="sparkles"
                      className="lucide lucide-sparkles w-4 h-4"
                      style={{ color: '#5E9EA6' }}
                    >
                      <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"></path>
                      <path d="M20 2v4"></path>
                      <path d="M22 4h-4"></path>
                      <circle cx="4" cy="20" r="2"></circle>
                    </svg>
                    {t('landing.tailoredProposals')}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">{t('landing.postYourRequest')}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
