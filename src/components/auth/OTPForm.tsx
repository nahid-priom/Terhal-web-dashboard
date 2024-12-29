'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import OtpInput from 'react-otp-input';

import useAuthStore from '@/store/authStore';
import LoginOtpSchema from '@/validations/auth/loginOtpSchema';

import { Button } from '../common/button';
import { useAuth } from '../hooks/auth/useAuth';

export default function OTPForm({ params }: { params: { locale: string } }) {
  const { loading, loginOtpSubmit, sendOtpSubmit } = useAuth();
  const t = useTranslations('SignIn');
  const v = useTranslations('ValidationMessages');
  const { phoneNumber } = useAuthStore();

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(LoginOtpSchema(v)),
    defaultValues: {
      otp: '',
    },
  });

  const onSubmit = async (data: any) => {
    await loginOtpSubmit({ phone: phoneNumber, otp: data.otp }, params.locale);
  };

  const handleResendCode = async () => {
    await sendOtpSubmit({ phone: phoneNumber }, params.locale);
  };

  const onInvalid = (errors: any) => {
    console.error('Validation Errors:', errors); // Log validation errors to console
    // You can add custom error handling logic here
  };

  const DEFAULT_IMAGE = '/images/logo.svg';

  return (
    <div className="mx-7 flex w-full flex-col justify-center md:mx-[56px]">
      <div className="mb-20 flex items-center justify-center">
        <Link href={`/${params.locale}`}>
          <img src={DEFAULT_IMAGE} alt="logo" />
        </Link>
      </div>
      <div>
        <h1 className="text-[32px] font-[400] text-[#3D3D3D]">{t('verify_phone')}</h1>
        <p className="text-[14px] font-[400] text-[#888888]">
          {t('otp_message')}
          {' '}
          {phoneNumber && `(${phoneNumber})`}
        </p>
      </div>
      <div className="mt-[24px]">
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex flex-col items-start justify-center gap-[20px]">
          {/* OTP Input */}
          <div className="mt-8 w-full">
            <Controller
              name="otp"
              control={control}
              render={({ field }) => (
                <OtpInput
                  value={field.value}
                  onChange={field.onChange}
                  numInputs={6}
                  renderSeparator={<span></span>}
                  renderInput={props => <input {...props} />}
                  containerStyle={{
                    width: '100%',
                    gap: '12px',
                    backgroundColor: 'transparent',
                  }}
                  inputStyle={{
                    borderBottom: '2px solid #D1D1D1',
                    width: '100%',
                    color: '#353535',
                    fontSize: '24px',
                    backgroundColor: 'transparent',
                  }}
                />
              )}
            />
            {errors.otp && (
              <p className="mt-2 text-xs text-red-500">{errors.otp.message}</p>
            )}
          </div>

          {/* Resend Code & Continue */}
          <div className="mt-20 w-full">
            <div
              onClick={handleResendCode}
              className="mb-2 cursor-pointer text-center text-sm font-medium text-[#5F9AA5]"
            >
              {t('resend_code')}
            </div>
            <Button
              type="submit"
              className="h-14 w-full rounded-[12px] bg-[#5F9AA5] text-[16px] font-[600] text-white"
              disabled={loading} // Disable if loading
            >
              {loading ? t('loading') : t('continue')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
