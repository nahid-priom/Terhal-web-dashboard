'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import AuthStatus from '@/app/[locale]/(unauth)/AuthStatus';
import { Button } from '@/components/common/button';
import LanguageSwitcher from '@/components/common/languageSwitcher';

export default function Layout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const [scrolled, setScrolled] = useState(false);

  // Scroll Effect for Sticky Header
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="relative px-5 text-xl lg:px-0 [&_p]:my-6">
      {/* Animated Header */}
      <motion.header
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={`border-b-solid sticky top-0 z-30 h-[73px] border-b border-b-[#E4E7EC] bg-white ${
          scrolled ? 'bg-opacity-90 shadow-md backdrop-blur-md' : ''
        }`}
      >
        <div className="container mx-auto flex size-full items-center justify-between">
          {/* Logo Animation */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="flex items-center justify-start"
          >
            <Link href={`/${props.params.locale}`}>
              <Image
                src="/images/logo.svg"
                width={200}
                height={100}
                alt="terhal-website"
                className="object-cover"
              />
            </Link>
          </motion.div>

          {/* Right Section */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
            }}
            className="flex items-center justify-between gap-3"
          >
            {/* Language Switcher */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0 } }}
            >
              <LanguageSwitcher locale={props.params.locale} />
            </motion.div>

            {/* Sign Up Button (Hidden on Mobile) */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0 } }}
              className="hidden h-10 w-fit items-center justify-center rounded-md border border-solid border-[#E4E7EC]"
            >
              <Button>Sign up</Button>
            </motion.div>

            {/* Auth Status */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: -10 }, visible: { opacity: 1, y: 0 } }}
            >
              <AuthStatus locale={props.params.locale} title="Sign in" />
            </motion.div>
          </motion.div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div>{props.children}</div>
    </div>
  );
}
