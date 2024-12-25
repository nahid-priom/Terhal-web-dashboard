'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import React from 'react';
import { useForm } from 'react-hook-form';

import { FloatingInput } from '@/components/common/floatingInput';
import { Plus, User } from '@/components/icons';
import LoginSchema from '@/validations/loginSchema';

import { Button } from '../common/button';
import { useAuth } from '../hooks/auth/‍useAuth';

export default function ProfileForm({ params }: { params: { locale: string } }) {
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
    <div className="mx-7 flex w-full flex-col justify-center   md:mx-[56px]">
      <div className="mb-20 flex items-center justify-center">
        <Link href={`/${params.locale}`}>
          <img src={DEFAULT_IMAGE} alt="logo" />
        </Link>
      </div>
      <div className="text-center">
        <h1 className="text-[32px] font-[400]  text-[#3D3D3D]">
          {t('welcome')}
          {' '}
          👋🏼!
        </h1>
        <p className="text-[14px] font-[400] text-[#888888]">
          {t('setup_profile')}
        </p>
      </div>
      <div className="mt-[24px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col items-start justify-center gap-[20px]"
        >

          <div className="relative m-auto mb-8">
            <div className="flex size-[134px] items-center justify-center rounded-full border border-[#E7E7E7] bg-[#F6F6F6]">
              <User />
            </div>

            <div className="absolute inset-x-0 bottom-[-16px] m-auto  block">
              <div
                className=" m-auto  flex size-[44px] items-center justify-center rounded-full  border-2 border-white bg-[#5F9AA5]"
              >
                <Plus />
              </div>
            </div>
          </div>
          <FloatingInput label="Name" />

          <div className="mt-20 w-full">
            <Button
              disabled={loading}
              type="submit"
              className=" h-14 w-full rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
            >
              {t('lets_go')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
