import { motion, useInView } from 'framer-motion';
import { LinkedinIcon, MailIcon, PhoneIcon, PinIcon } from 'lucide-react';
import Link from 'next/link';
import { useRef } from 'react';

import AuthStatus from '@/app/[locale]/(unauth)/AuthStatus';

export default function Footer({ locale, t }: { locale: string; t: any }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' }); // ✅ Runs only once

  return (
    <footer ref={ref}>
      <div className="container mx-auto pt-20">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="flex flex-col-reverse gap-5 px-5 pb-5 lg:flex-row lg:px-0"
        >
          {/* Left Section (Logo & Contact Info) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="w-full lg:w-1/2"
          >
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
              <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                <Link href="https://www.linkedin.com/in/terhal-app-91044834a?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app" target="_blank">
                  <LinkedinIcon />
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Section (Links & AuthStatus) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="flex w-full flex-col lg:w-1/2 lg:items-end"
          >
            <div className="w-full lg:w-1/3">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
                className="flex justify-between gap-4"
              >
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
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
                className="w-full"
              >
                <AuthStatus locale={locale} title={t('landing.company.tryAsAgency')} />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* Footer Bottom Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
          className="border-t border-[#EDEDED] p-2 text-center text-sm text-[#888888]"
        >
          {t('landing.footer')}
        </motion.div>
      </div>
    </footer>
  );
}
