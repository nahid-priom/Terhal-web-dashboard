"use client";

import Image from 'next/image';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { isAuthenticated as checkIsAuthenticated } from '@/utils/authUtils';

import LoginForm from '@/components/auth/LoginForm';

const SignInPage = (props: { params: { locale: string } }) => {
  const router = useRouter();

  useEffect(() => {
    if (checkIsAuthenticated()) {
      router.replace(`/${props.params.locale}/panel/offers`);
    }
  }, [router, props.params.locale]);

  return (
    <div className="flex h-screen w-full flex-col items-start bg-[#deebed] md:flex-row md:bg-white">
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
      <div className="flex h-[60vh] w-full items-center justify-center rounded-[16px] bg-white md:h-screen md:flex-[.33] md:rounded-none">
        <LoginForm params={props.params} />
      </div>
    </div>
  );
};

export default SignInPage;
