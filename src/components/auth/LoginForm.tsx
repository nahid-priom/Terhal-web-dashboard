'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useForm } from 'react-hook-form';

import PhoneInput from '@/components/common/phoneInput';
import { useAuth } from '@/components/hooks/auth/useAuth';
import useAuthStore from '@/store/authStore';
import SendOtpSchema from '@/validations/auth/sendOtpSchema';

import { Button } from '../common/button';

export default function LoginForm({ params }: { params: { locale: string } }) {
  const { loading, sendOtpSubmit } = useAuth();
  const setPhoneNumber = useAuthStore(state => state.setPhoneNumber);

  const t = useTranslations('SignIn');
  const v = useTranslations('ValidationMessages');

  const {
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(SendOtpSchema(v)),
    defaultValues: {
      phone: '+98', // Default country code concatenated with phone
    },
  });

  const onSubmit = async (data: any) => {
    setPhoneNumber(data.phone); // Save full phone number in the store
    await sendOtpSubmit({ phone: data.phone }, params.locale);
  };

  return (
    <div className="mx-7 flex w-full flex-col justify-center md:mx-[56px]">
      <div className="mb-20 flex items-center justify-center">
        <Link href={`/${params.locale}`}>
          <img src="/images/logo.svg" alt="Company logo" />
        </Link>
      </div>
      <div>
        <h1 className="text-[32px] font-[400] text-gray-900">{t('login_signup')}</h1>
        <p className="text-[14px] font-[400] text-gray-500">{t('personalized_experience')}</p>
      </div>
      <div className="mt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col items-start gap-5">
          <PhoneInput
            countryCode={getValues('phone').substring(0, 3)} // Extract country code
            phoneNumber={getValues('phone').substring(3)} // Extract phone number
            onChange={fullPhone => setValue('phone', fullPhone)}
            errorMessage={errors.phone?.message}
          />

          <Button
            type="submit"
            className={`mt-10 h-14 w-full rounded-lg ${
              loading ? 'bg-gray-300' : 'bg-[#5F9AA5]'
            } text-[16px] font-semibold text-white`}
            disabled={loading}
          >
            {loading ? t('loading') : t('continue')}
          </Button>

          <Link href={`/${params.locale}/auth/sign-in`} className="w-full text-center font-medium text-gray-900">
            {t('dashboardLogin')}
          </Link>
        </form>
      </div>
    </div>
  );
}
