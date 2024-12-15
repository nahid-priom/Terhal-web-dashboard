'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import { FloatingInput } from '@/components/common/floatingInput';
import { FloatingTextArea } from '@/components/common/floatingTextArea';
import CreateAgencySchema from '@/validations/CreateAgencySchema';

import { Button } from '../common/button';
import { Label } from '../common/label';
import { useAgency } from '../hooks/agencies/useAgency';
import { useFileUpload } from '../hooks/files/useUpload';
import { Camera, Eye, EyeOff } from '../icons';

export default function CreateAgenciesForm(props: any) {
  const locale = props.props;

  const { loading, onCreateAgency } = useAgency();
  const router = useRouter();
  const { uploadSingle } = useFileUpload();
  const [image, setImage] = useState('');
  const [avatar, setAvatar] = useState('');
  const [banner, setBanner] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
    resolver: yupResolver(CreateAgencySchema(v)),
  });

  const onSubmit = async (data: any) => {
    const _data = { ...data, avatar, banner, firstName: '', lastName: '' };
    await onCreateAgency(_data);
    router.push(`/${locale}/panel/agencies`);
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
      <form
        action=""
        className="w-full space-y-4 p-6"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
          <div>{t('add_agencies')}</div>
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
              {a('create')}
            </Button>
          </div>
        </div>
        <div className="w-full lg:w-1/2">
          {/* Avatar Upload */}
          <div className="relative mb-6 size-[120px]">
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
                    {a('click_to_upload_banner')}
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
              type="text"
              locale={locale}
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('agency_username')}
              {...register('username')}
              error={errors?.username?.message}
              type="text"
              locale={locale}
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('email')}
              {...register('email')}
              error={errors?.email?.message}
              placeholder="exp: company@gmail.com"
              type="email"
              locale={locale}
            />
          </div>

          <div className="relative mb-4">
            <FloatingInput
              label={t('password')}
              {...register('password')}
              error={errors?.password?.message}
              type={showPassword ? 'text' : 'password'}
              locale={locale}
            />
            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-6 cursor-pointer  text-gray-600 ltr:right-3 rtl:left-3"
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </span>
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('whatsapp_number')}
              {...register('whatsappPhone')}
              error={errors?.password?.message}
              type="text"
              locale={locale}
            />
          </div>

          <div className="mb-4">
            <FloatingTextArea
              label={t('description')}
              {...register('description')}
              className="mt-3 w-full rounded-lg border border-gray-300 p-3 text-sm"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
