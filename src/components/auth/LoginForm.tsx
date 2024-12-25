'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useForm } from 'react-hook-form';

import PhoneInput from '@/components/common/phoneInput';
import LoginSchema from '@/validations/loginSchema';

import { Button } from '../common/button';
import { useAuth } from '../hooks/auth/‍useAuth';

export default function LoginForm({ params }: { params: { locale: string } }) {
  const { loading, loginSubmit } = useAuth();
  const t = useTranslations('SignIn');
  const v = useTranslations('ValidationMessages');
  const {
    handleSubmit,
  } = useForm({
    resolver: yupResolver(LoginSchema(v)),
  });
  // Handle form submission
  const onSubmit = async (data: any) => {
    await loginSubmit(data, params.locale);
  };
  const DEFAULT_IMAGE = '/images/logo.svg';

  return (
    <div className="mx-7 flex w-full flex-col justify-center  md:mx-[56px]">
      <div className="mb-20 flex items-center justify-center">
        <Link href={`/${params.locale}`}>
          <img src={DEFAULT_IMAGE} alt="logo" />
        </Link>
      </div>
      <div className="">
        <h1 className="text-[32px] font-[400]  text-[#3D3D3D]">
          {t('login_signup')}
        </h1>
        <p className="text-[14px] font-[400] text-[#888888]">
          {t('personalized_experience')}
        </p>
      </div>
      <div className="mt-[24px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col items-start justify-center gap-[20px]"
        >

          <div className="w-full">
            <PhoneInput />
            <div className="mt-4 text-sm font-normal text-[#888888]">
              {t('confirmation_message')}
            </div>
          </div>
          <Button
            disabled={loading}
            type="submit"
            className="mt-20 h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
          >
            {t('continue')}
          </Button>
        </form>
      </div>
    </div>
  );
}
