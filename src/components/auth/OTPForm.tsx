'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import OtpInput from 'react-otp-input';

import LoginSchema from '@/validations/loginSchema';

import { Button } from '../common/button';
import { useAuth } from '../hooks/auth/‍useAuth';

export default function OTPForm({ params }: { params: { locale: string } }) {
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
  const [otp, setOtp] = useState('');

  return (
    <div className="mx-7 flex w-full flex-col justify-center   md:mx-[56px]">
      <div className="mb-20 flex items-center justify-center">
        <Link href={`/${params.locale}`}>
          <img src={DEFAULT_IMAGE} alt="logo" />
        </Link>
      </div>
      <div className="">
        <h1 className="text-[32px] font-[400]  text-[#3D3D3D]">
          {t('verify_phone')}
        </h1>
        <p className="text-[14px] font-[400] text-[#888888]">
          {t('otp_message')}
        </p>
      </div>
      <div className="mt-[24px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col items-start justify-center gap-[20px]"
        >

          <div className="mt-8 w-full">
            <OtpInput
              value={otp}
              onChange={setOtp}
              numInputs={6}
              renderSeparator={<span></span>}
              renderInput={(props: any) => <input {...props} />}
              containerStyle={{ width: '100%', gap: '12px', backgroundColor: 'transparent' }}
              inputStyle={{ borderBottom: '2px solid #D1D1D1', width: '100%', color: '#353535', fontSize: '24px', backgroundColor: 'transparent' }}
            />
          </div>

          <div className="mt-20 w-full">
            <div className="mb-2 text-center text-sm font-medium text-[#5F9AA5]">{t('resend_code')}</div>
            <Button
              disabled={loading}
              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
            >
              {t('continue')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
