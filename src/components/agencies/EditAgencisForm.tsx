'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import { FloatingInput } from '@/components/common/floatingInput';
import { useAgency, useUpdateAgency } from '@/components/hooks/agencies';
import { toast } from '@/components/hooks/common/use-toast';
import EditAgencySchema from '@/validations/EditAgencySchema';

import { Button } from '../common/button';
import { Label } from '../common/label';
import { useFileUpload } from '../hooks/files/useUpload';
import { Camera } from '../icons';

interface UpdateAgenciesFormProps {
  agencyId: string;
  locale: string;
}

export default function UpdateAgenciesForm({ agencyId, locale }: UpdateAgenciesFormProps) {
  const { data: agency, refetch: refetchAgency } = useAgency(agencyId);
  const updateAgency = useUpdateAgency();
  const router = useRouter();
  const { uploadSingle } = useFileUpload();
  const [image, setImage] = useState('');
  const [avatar, setAvatar] = useState('');
  const [banner, setBanner] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const t = useTranslations('translations');

  const uploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void,
  ) => {
    if (e.target.files?.[0]) {
      try {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', e.target.files[0]);
        setImageCallback(URL.createObjectURL(e.target.files[0]));
        const uploadResp = await uploadSingle(formData);
        setPathCallback(uploadResp!.id);
      }
      catch (error) {
        console.error(error);
      }
      finally {
        setIsUploading(false);
      }
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(EditAgencySchema(t)),
    defaultValues: {
      agencyName: agency?.agencyName,
      avatar: agency?.avatar,
      email: agency?.email,
      username: agency?.username,
      description: agency?.description,
      banner: agency?.banner,
      phone: agency?.phone,
    },
  });

  useEffect(() => {
    if (agency) {
      reset({
        agencyName: agency.agencyName || '',
        avatar: agency.avatar || '',
        email: agency.email || '',
        username: agency.username || '',
        description: agency.description || '',
        banner: agency.banner || '',
        phone: agency.phone || '',
      });
      setImage(agency.avatar || '');
      setAvatar(agency.avatar || '');
      setBanner(agency.banner || '');
      setBannerImage(agency.banner || '');
    }
  }, [agency, reset]);

  const onSubmit = async (data: any) => {
    const _data = { ...data, avatar, banner, firstName: '', lastName: '' };

    try {
      await updateAgency.mutateAsync({
        id: agencyId,
        data: _data,
      });

      toast({
        variant: 'success',
        description: t('common.message.item_updated'),
      });

      await refetchAgency();
      router.push(`/${locale}/panel/agencies/${agencyId}`);
    }
    catch (error: any) {
      toast({
        variant: 'error',
        description: error?.message || 'Failed to update agency details.',
      });
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <form
        action=""
        className="w-full space-y-4"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
          <div>{t('pages.agency.edit_agencies')}</div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.push(`/${locale}/panel/agencies/${agencyId}`)}
            >
              {t('common.buttons.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={isUploading}
            >
              {t('common.buttons.update')}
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
              label={t('components.table.fields.agency_name')}
              error={errors?.agencyName?.message}
              {...register('agencyName')}
              placeholder="Company name"
              type="text"
              locale={locale}
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('components.table.fields.agency_username')}
              {...register('username')}
              error={errors?.username?.message}
              placeholder="username"
              type="text"
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('components.table.fields.email')}
              {...register('email')}
              error={errors?.email?.message}
              placeholder="exp: company@gmail.com"
              type="email"
            />
          </div>

          <div className="mb-4">
            <FloatingInput
              label={t('components.table.fields.phoneNumber')}
              error={errors?.phone?.message}
              {...register('phone')}
              placeholder={t('components.table.fields.phoneNumber')}
              type="text"
            />
          </div>

          <div className="mb-4">
            <textarea
              {...register('description')}
              placeholder={t('components.table.fields.description')}
              className="w-full
                          rounded-[10px]
                          border
                        border-[#D0D5DD]
                          bg-transparent
                          p-3
                          font-medium
                        text-[#667085]"
              rows={5}
            />
          </div>
        </div>
      </form>
    </div>
  );
}
