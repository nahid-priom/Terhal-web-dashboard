import { LinkedinIcon, MailIcon, PhoneIcon, PinIcon } from 'lucide-react';
import Link from 'next/link';

export default function Footer({ locale, t }: { locale: string; t: any }) {
  return (
    <footer>
      <div className="container mx-auto pt-20">
        <div className="flex flex-col-reverse gap-5 px-5 pb-5 lg:flex-row lg:px-0">
          <div className="w-full lg:w-1/2">
            <Link href={`/${locale}`}>
              <img
                src="/images/logo.svg"
                alt="logo"
                className="object-cover"
                width={200}
                height={100}
              />
            </Link>
            <div className="mt-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <MailIcon />
                <span className="text-sm text-black">customerservice@terhal.app</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon />
                <span className="ltr text-sm text-black" dir="ltr">{t('landing.phone')}</span>
              </div>
              <div className="flex items-center gap-2">
                <PinIcon />
                <span className="text-sm text-black">{t('landing.country')}</span>
              </div>
            </div>
            <div className="my-3 flex gap-3">
              <Link href="https://www.linkedin.com/in/terhal-app-91044834a?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app" target="_blank">
                <LinkedinIcon />
              </Link>
            </div>
          </div>
          <div className="flex w-full flex-col lg:w-1/2 lg:items-end">
            <div className="w-full lg:w-1/3">
              <div className="flex justify-between gap-4">
                <div>
                  <div className="mb-5 text-base text-black">{t('landing.support.title')}</div>
                  <ul>
                    <li className="mb-3 text-sm text-black">
                      <Link href={`/${locale}/contact-us`}>
                        {t('landing.support.contactUs')}
                      </Link>
                    </li>
                    <li className="mb-3 text-sm text-black">
                      <Link href={`/${locale}/privacy-policy`}>
                        {t('landing.support.privacyPolicy')}
                      </Link>
                    </li>
                    <li className="mb-3 text-sm text-black">
                      <Link href={`/${locale}/terms-conditions`}>
                        {t('landing.support.termsOfService')}
                      </Link>
                    </li>
                  </ul>
                </div>
                <div>
                  <div className="mb-5 text-base text-black">{t('landing.company.title')}</div>
                  <ul>
                    <li className="mb-3 text-sm text-black">
                      <Link href={`/${locale}/features`}>
                        {t('landing.company.features')}
                      </Link>
                    </li>
                    <li className="mb-3 text-sm text-black">
                      <Link href={`/${locale}/why-terhal`}>
                        {t('landing.company.whyTerhal')}
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="mt-3 w-full rounded-xl bg-[#5E9EA6] p-2 text-center text-sm text-white">
                <Link href={`/${locale}/sign-in`}>
                  {t('landing.company.tryAsAgency')}
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-[#EDEDED] p-2 text-center text-sm text-[#888888]">
          {t('landing.footer')}
        </div>
      </div>
    </footer>
  );
}
