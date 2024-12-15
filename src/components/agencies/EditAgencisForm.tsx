'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import type { IUserSchema } from '@/apis/users';
import { FloatingInput } from '@/components/common/floatingInput';
import { FloatingTextArea } from '@/components/common/floatingTextArea';
import EditAgencySchema from '@/validations/EditAgencySchema';

import { Button } from '../common/button';
import { Label } from '../common/label';
import { useAgency } from '../hooks/agencies/useAgency';
import { useFileUpload } from '../hooks/files/useUpload';
import { Camera } from '../icons';

export default function UpdateAgenciesForm({ agency, locale }: { agency?: IUserSchema; locale: string }) {
  const { loading, onUpdateAgency } = useAgency(); // Use the update function
  const router = useRouter();
  const { uploadSingle } = useFileUpload();
  const [image, setImage] = useState(agency?.avatar ?? '');
  const [avatar, setAvatar] = useState(agency?.avatar ?? '');
  const [banner, setBanner] = useState(agency?.banner ?? '');
  const [bannerImage, setBannerImage] = useState(agency?.banner ?? '');
  // const [showPassword, setShowPassword] = useState(false);
  const t = useTranslations('Agency');
  const a = useTranslations('Actions');
  const v = useTranslations('ValidationMessages');

  const uploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void,
  ) => {
    if (e.target.files?.[0]) {
      const formData = new FormData();
      formData.append('file', e.target.files[0]);
      setImageCallback(URL.createObjectURL(e.target.files[0]));
      const uploadResp = await uploadSingle(formData);
      setPathCallback(uploadResp!.id);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(EditAgencySchema(v)),
    defaultValues: {
      agencyName: agency?.agencyName,
      avatar: agency?.avatar,
      email: agency?.email,
      username: agency?.username,
      description: agency?.description,
      banner: agency?.banner,
      whatsappPhone: agency?.whatsappPhone,
    },
  });

  const onSubmit = async (data: any) => {
    const _data = { ...data, avatar, banner, firstName: '', lastName: '' };
    await onUpdateAgency(agency!.id, _data); // Use the update function
    router.push(`/${locale}/panel/agencies`);
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <form
        action=""
        className="w-full space-y-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
          <div>{t('edit_agencies')}</div>

          <div className="flex gap-3">
            <Button
              className="rounded-[12px] border border-solid border-[#D0D5DD] text-[16px] font-[600]"
              onClick={() => router.push(`/${locale}/panel/agencies`)}
            >
              {a('cancel')}
            </Button>
            <Button
              disabled={loading}
              type="submit"
              className="rounded-[12px] bg-7cb-500 text-[16px] font-[600] text-white"
            >
              {a('update')}
            </Button>
          </div>
        </div>

        <div className="w-full lg:w-1/2">
          {/* Avatar Upload */}
          <div className="relative mb-6 size-[120px] ">
            <Image
              src={image || '/images/upload.svg'}
              alt="upload"
              height={100}
              width={100}
              className="size-full rounded-full border border-[#E7E7E7] object-cover"
            />
            <input
              onChange={e => uploadFile(e, setImage, setAvatar)}
              type="file"
              name="file-upload-avatar"
              hidden
              id="avatar-image"
              className="hidden"
              size={500000}
              accept="image/png, image/jpeg"
            />
            <Label
              className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-1 ltr:right-1 rtl:left-1"
              htmlFor="avatar-image"
            >
              <Camera />
            </Label>
          </div>

          {/* Banner Upload */}
          <div className="relative mb-6 h-[200px] w-full rounded-lg border border-[#E7E7E7] bg-gray-200">
            {bannerImage
              ? (
                  <Image
                    src={bannerImage}
                    alt="banner upload"
                    layout="fill"
                    objectFit="cover"
                    className="rounded-lg"
                  />
                )
              : (
                  <div className="flex size-full items-center justify-center text-gray-500">
                    <p>Click to upload banner</p>
                  </div>
                )}
            <input
              onChange={e => uploadFile(e, setBannerImage, setBanner)}
              type="file"
              name="file-upload-banner"
              hidden
              id="banner-image"
              className="hidden"
              size={500000}
              accept="image/png, image/jpeg"
            />
            <Label
              className="absolute bottom-2 cursor-pointer rounded-full bg-7cb-500 p-2 ltr:right-2 rtl:left-2"
              htmlFor="banner-image"
            >
              <Camera />
            </Label>
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('agency_name')}
              error={errors?.agencyName?.message}
              {...register('agencyName')}
              placeholder="Company name"
              type="text"
              locale={locale}
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('agency_username')}
              {...register('username')}
              error={errors?.username?.message}
              placeholder="username"
              type="text"
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('email')}
              {...register('email')}
              error={errors?.email?.message}
              placeholder="exp: company@gmail.com"
              type="email"
            />
          </div>

          {/* <div className="relative mb-4"> */}
          {/*  <Label>{t('password')}</Label> */}
          {/*  <Input */}
          {/*    {...register('password')} */}
          {/*    error={errors.password} */}
          {/*    type={showPassword ? 'text' : 'password'} */}
          {/*    placeholder="password" */}
          {/*  /> */}
          {/*  <span */}
          {/*    onClick={() => setShowPassword(!showPassword)} */}
          {/*    className="absolute right-3 top-10 cursor-pointer text-gray-600" */}
          {/*  > */}
          {/*    {showPassword ? <EyeOff /> : <Eye />} */}
          {/*  </span> */}
          {/* </div> */}

          <div className="mb-4">
            <FloatingInput
              label={t('whatsapp_number')}
              error={errors?.whatsappPhone?.message}
              {...register('whatsappPhone')}
              placeholder={t('whatsapp_number')}
              type="text"
            />
          </div>

          <div className="mb-4">
            <FloatingTextArea
              label={t('description')}
              {...register('description')}
              placeholder={t('description')}
              className="w-full rounded-lg border border-gray-300 p-3 text-sm"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
