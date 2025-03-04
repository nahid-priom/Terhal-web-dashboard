'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

import AuthStatus from '@/app/[locale]/(unauth)/AuthStatus';
import { Button } from '@/components/common/button';
import LanguageSwitcher from '@/components/common/languageSwitcher';
import ReactQueryProvider from '@/components/common/ReactQueryProvider';

export default function Layout(props: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <ReactQueryProvider>
      <div className="relative px-5 text-xl lg:px-0 [&_p]:my-6">
        <motion.header
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`border-b-solid sticky top-0 z-30 h-[73px] border-b border-[#e4e7c] bg-white ${scrolled ? 'bg-opacity-90 shadow-md backdrop-blur-md' : ''}`}
        >

          <div className="container mx-auto flex size-full items-center justify-between">
            <motion.div
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="flex items-center justify-start"
            >
              <Link href={`/${props.params.locale}`}>
                <Image
                  src="/images/logo.svg"
                  alt="logo"
                  width={200}
                  height={100}
                  className="object-cover"
                />
              </Link>
            </motion.div>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
              }}
              className="flex items-center justify-between gap-3"
            >

              <motion.div variants={{
                hidden: { opacity: 0, y: -10 },
                visible: { opacity: 1, y: 0 },
              }}
              >
                <LanguageSwitcher locale={props.params.locale} />
              </motion.div>
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: -10 },
                  visible: { opacity: 1, y: 0 },
                }}
                className="hidden h-10 w-fit items-center justify-center rounded-md border border-solid border-[#e4e7ec]"
              >
                <Button>Sign Up</Button>
              </motion.div>

              <motion.div variants={{
                hidden: { opacity: 0, y: -10 },
                visible: { opacity: 1, y: 0 },
              }}
              >
                <AuthStatus locale={props.params.locale} title="Sign in" />
              </motion.div>
            </motion.div>
          </div>
        </motion.header>
        <div>{props.children}</div>
      </div>
    </ReactQueryProvider>
  );
}
