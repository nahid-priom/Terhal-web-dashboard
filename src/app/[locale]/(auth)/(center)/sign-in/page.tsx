"use client";

import Image from 'next/image';
import { useEffect, use } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { isAuthenticated as checkIsAuthenticated } from '@/utils/authUtils';

import LoginForm from '@/components/auth/LoginForm';
import Link from 'next/link';

const SignInPage = (props: { params: Promise<{ locale: string }> }) => {
  const params = use(props.params);
  const router = useRouter();


  const getUserRedirectPath = (userRole?: string) => {
    if (userRole === 'admin' || userRole === 'agency') return '/panel/offers';
    return '/offers';
  };

  useEffect(() => {

    try {
      const isAdmin = typeof window !== 'undefined' && localStorage.getItem('role') === 'admin';
      const isAgency = typeof window !== 'undefined' && localStorage.getItem('role') === 'agency';
      if (checkIsAuthenticated()) {
        router.replace(`/${params.locale}${getUserRedirectPath(isAdmin ? 'admin' : isAgency ? 'agency' : 'user')}`);
      }
    } catch (e) {
      console.log({ error: e })
    }
  }, [router, params.locale]);


  return (
    <div className="flex max-h-fit w-full flex-col items-start bg-[#deebed] md:flex-row md:bg-white">
      <div className="w-full md:flex-[.66]">

        <Image
          src="/images/login-screen.svg"
          width={100}
          height={100}
          className="hidden w-full object-cover md:block lg:h-screen"
          alt="login"
        />
        <Image
          src="/images/login-mobile.svg"
          width={100}
          height={100}
          className="block h-[40vh] w-full object-cover md:hidden"
          alt="login"
        />
      </div>

      <div className="flex fcol h-[60vh] w-full items-center justify-center rounded-[16px] bg-white md:h-screen md:flex-[.33] md:rounded-none">

        <LoginForm params={params} />
      </div>
    </div>
  );
};

export default SignInPage;
