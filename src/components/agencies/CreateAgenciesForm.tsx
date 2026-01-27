'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { FloatingInput } from '@/components/common/floatingInput';
import { useCreateAgency } from '@/components/hooks/agencies';
import { useToast } from '@/components/hooks/common/use-toast';
import { useFileUpload } from '@/components/hooks/files/useUpload';
import CreateAgencySchema from '@/validations/CreateAgencySchema';

import { Button } from '../common/button';
import PhoneInput from '../common/phoneInput';
import { EditProfileFormValues } from '../profile/EditProfileForm';
import { Eye, EyeOff } from '../icons';
import { ExtraUsers } from '@/apis/users';

import AgencyImages from './AgencyImages';

interface CreateAgenciesFormProps {
  locale: string;
}

type UploadKind = 'avatar' | 'banner';

export default function CreateAgenciesForm({ locale }: CreateAgenciesFormProps) {
  const createAgency = useCreateAgency();
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations('translations');

  const { uploadAgencyBanner, uploadAgencyAvatar } = useFileUpload();

  const [avatarPreview, setAvatarPreview] = useState(''); // local preview
  const [avatarId, setAvatarId] = useState(''); // uploaded id

  const [bannerPreview, setBannerPreview] = useState(''); // cropped preview
  const [bannerId, setBannerId] = useState(''); // uploaded id

  const [showPassword, setShowPassword] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const phoneRef = useRef<any>(null);

  const MAX_FILE_SIZE_MB = 5;

  // ✅ Revoke old previews to avoid memory leaks
  // const safeSetPreview = (setter: (v: string) => void) => (nextUrl: string) => {
  //   setter((prev: string) => {
  //     if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
  //     return nextUrl;
  //   });
  // };

  const setAvatarPreviewSafe = useMemoSafeSetter(setAvatarPreview);
  const setBannerPreviewSafe = useMemoSafeSetter(setBannerPreview);

  function useMemoSafeSetter(setter: (v: string) => void) {
    return useCallback((nextUrl: string) => {
      setter(nextUrl);
    }, [setter]);
  }

  // Event-based uploader (avatar only is fine)
  const uploadAgencyImage = async (
    kind: UploadKind,
    e: React.ChangeEvent<HTMLInputElement>,
    setPreview: (url: string) => void,
    setId: (id: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      toast({
        variant: 'error',
        description: 'File size exceeds 5MB. Please upload a smaller file.',
      });
      e.target.value = '';
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append('file', file);

      const uploadResp =
        kind === 'avatar'
          ? await uploadAgencyAvatar(formData)
          : await uploadAgencyBanner(formData);

      if (uploadResp?.id) {
        setId(uploadResp.id);
      } else {
        toast({ variant: 'error', description: 'Failed to get uploaded file ID.' });
      }
    } catch {
      toast({ variant: 'error', description: `Failed to upload ${kind}.` });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // ✅ File-based uploader (REQUIRED for banner cropping result)
  const uploadAgencyImageFile = async (
    kind: UploadKind,
    file: File,
    setPreview: (url: string) => void,
    setId: (id: string) => void
  ) => {
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      toast({
        variant: 'error',
        description: 'File size exceeds 5MB. Please upload a smaller file.',
      });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append('file', file);

      const uploadResp =
        kind === 'avatar'
          ? await uploadAgencyAvatar(formData)
          : await uploadAgencyBanner(formData);

      if (uploadResp?.id) {
        setId(uploadResp.id);
      } else {
        toast({ variant: 'error', description: 'Failed to get uploaded file ID.' });
      }
    } catch {
      toast({ variant: 'error', description: `Failed to upload ${kind}.` });
    } finally {
      setIsUploading(false);
    }
  };

  const methods = useForm<EditProfileFormValues>({
    resolver: yupResolver(CreateAgencySchema(t)) as any,
    defaultValues: {
      contacts: [
        { type: ExtraUsers.MANAGER, name: '', email: '', phone: '' },
        { type: ExtraUsers.FINANCE, name: '', email: '', phone: '' },
        { type: ExtraUsers.EMERGENCY, name: '', email: '', phone: '' },
      ],
    },
    mode: 'onSubmit',
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    setError,
    watch,
    clearErrors,
  } = methods;

  const currentPhoneValue = watch('phone');

  useEffect(() => {
    setValue('phone', '', { shouldDirty: true, shouldTouch: true });
  }, [setValue]);

  useEffect(() => {
    if ((currentPhoneValue?.length || 0) > 5) {
      clearErrors('phone');
      return;
    }
    if (errors?.phone?.message) {
      phoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [errors, currentPhoneValue, clearErrors]);

  const phoneUpdateRef = useRef(false);

  const handlePhoneInputChange = useCallback(
    (value: string) => {
      if (phoneUpdateRef.current) return;
      try {
        phoneUpdateRef.current = true;
        setValue('phone', value, { shouldValidate: true });
      } finally {
        setTimeout(() => {
          phoneUpdateRef.current = false;
        }, 0);
      }
    },
    [setValue]
  );

  const onSubmit = async (formValues: any) => {
    setIsSubmitting(true);

    if (!formValues?.phone) {
      setError('phone', { message: t('validationMessages.phoneIsRequired') });
      setIsSubmitting(false);
      return;
    }

    // CONTACTS VALIDATION
    const contacts = formValues.contacts || [];
    const hasIncompleteContact = contacts.some((c: any) => {
      if (!c) return true;
      const nameValid = c.name?.trim();
      const emailValid = c.email?.trim();
      const phoneValid = (c.phone?.trim()?.length ?? 0) > 5;

      // allow fully empty row
      if (!nameValid && !emailValid && !phoneValid) return false;

      return !nameValid || !emailValid || !phoneValid;
    });

    if (hasIncompleteContact) {
      toast({
        variant: 'error',
        description: 'Please complete all contact fields (name, email, phone).',
      });
      setIsSubmitting(false);
      return;
    }

    const filteredContacts = contacts.filter(
      (c: any) =>
        c &&
        c.name?.trim() &&
        c.email?.trim() &&
        (c.phone?.trim()?.length ?? 0) > 5
    );

    const sanitizedExtraEmails = (formValues.extraEmails || [])
      .map((email: string) => email?.trim())
      .filter(Boolean);

    const dataToSend = {
      ...formValues,
      extraEmails: sanitizedExtraEmails,
      contacts: filteredContacts,
      avatar: avatarId,
      banner: bannerId,
      username: formValues.agencyName?.trim(),
      firstName: formValues.agencyName.split(' ')[0]?.trim(),
      lastName: formValues.agencyName.split(' ')[1]?.trim() || ' ',
    };

    try {
      await createAgency.mutateAsync(dataToSend);
      router.push(`/${locale}/panel/agencies`);
    } catch (error: any) {
      toast({
        variant: 'error',
        description:
          error?.response?.data?.errors?.join(', ') ||
          error?.response?.data?.error ||
          error?.response?.data?.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] pb-6">
      <FormProvider {...methods}>
        <form className="w-full space-y-4 p-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-4">
            <div>{t('pages.agency.add_agencies')}</div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => router.push(`/${locale}/panel/agencies`)}
                type="button"
              >
                {t('common.buttons.cancel')}
              </Button>

              <Button type="submit" disabled={isUploading || isSubmitting}>
                {isUploading
                  ? t('common.buttons.uploading') || 'Uploading...'
                  : t('common.buttons.create')}
              </Button>
            </div>
          </div>

          <div className="w-full lg:w-2/3">
            <AgencyImages
              t={t}
              avatarId={avatarId}
              avatarPreview={avatarPreview}
              setAvatarId={setAvatarId}
              setAvatarPreview={setAvatarPreviewSafe}
              bannerId={bannerId}
              bannerPreview={bannerPreview}
              setBannerId={setBannerId}
              setBannerPreview={setBannerPreviewSafe}
              uploadAvatar={(e, setPreview, setId) =>
                uploadAgencyImage('avatar', e, setPreview, setId)
              }
              //  this is what the cropper calls on Save
              uploadBannerFile={(file, setPreview, setId) => uploadAgencyImageFile('banner', file, setPreview, setId)}
              maxSizeMB={MAX_FILE_SIZE_MB}
            />

            <div className="mb-4">
              <FloatingInput
                label={t('components.table.fields.agency_name')}
                error={errors?.agencyName?.message}
                {...register('agencyName')}
                type="text"
                locale={locale}
                className="rtl:font-english-medium"
              />
            </div>

            <div className="mb-4">
              <FloatingInput
                label={t('components.table.fields.email')}
                {...register('email')}
                error={errors?.email?.message}
                placeholder="exp: company@gmail.com"
                type="email"
                locale={locale}
                className="rtl:font-english-medium"
              />
            </div>

            <div className="mb-4" ref={phoneRef}>
              <PhoneInput
                value={currentPhoneValue || ''}
                onChange={(value) => handlePhoneInputChange(value)}
                name="phone"
                errorMessage={isSubmitting ? errors?.phone?.message : undefined}
                placeholder={t('components.table.fields.phoneNumber')}
                defaultCountry="KW"
                required
                showAllCountries={true}
                className="rtl:font-english-medium"
              />
              {errors?.phone?.message && (
                <small className="text-red-600 font-normal">{errors?.phone?.message}</small>
              )}
            </div>

            <div className="relative mb-4">
              <FloatingInput
                label={t('components.table.fields.password_label')}
                {...register('password')}
                error={errors?.password?.message}
                type={showPassword ? 'text' : 'password'}
                locale={locale}
                className="rtl:font-english-medium"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-6 cursor-pointer text-gray-600 ltr:right-3 rtl:left-3"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </span>
            </div>

            <div className="mb-4">
              <FloatingInput
                label={t('components.table.fields.ibanNumber')}
                {...register('ibanNumber')}
                error={errors?.ibanNumber?.message}
                type="text"
                locale={locale}
                className="rtl:font-english-medium"
                onInput={(e: any) => {
                  const valueWithoutSpaces = e.target.value.replace(/\s+/g, '');
                  setValue('ibanNumber', valueWithoutSpaces, { shouldValidate: true });
                }}
              />
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
