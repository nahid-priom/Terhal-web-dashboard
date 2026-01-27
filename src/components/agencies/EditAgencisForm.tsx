'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';

import { FloatingInput } from '@/components/common/floatingInput';
import { useAgency, useUpdateAgency } from '@/components/hooks/agencies';
import { useToast } from '@/components/hooks/common/use-toast';
import EditAgencySchema from '@/validations/EditAgencySchema';
import { parsePhoneNumber } from '@/utils/phoneValidation';

import { Button } from '../common/button';
import PhoneInput from '../common/phoneInput';
import { useFileUpload } from '../hooks/files/useUpload';
import { Eye, LucideEyeOff } from 'lucide-react';
import { ExtraUsers } from '@/apis/users';

import AgencyImages from './AgencyImages';

interface UpdateAgenciesFormProps {
  agencyId: string;
  locale: string;
}

type UploadKind = 'avatar' | 'banner';

const MAX_FILE_SIZE_MB = 5;

export default function UpdateAgenciesForm({ agencyId, locale }: UpdateAgenciesFormProps) {
  const { data: agency, refetch: refetchAgency } = useAgency(agencyId);
  const updateAgency = useUpdateAgency();
  const router = useRouter();
  const t = useTranslations('translations');
  const { toast } = useToast();

  const { uploadAgencyAvatar, uploadAgencyBanner } = useFileUpload();

  // previews (can be blob or remote url)
  const [avatarPreview, setAvatarPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');

  // ids to send to backend
  const [avatarId, setAvatarId] = useState('');
  const [bannerId, setBannerId] = useState('');

  const [isUploading, setIsUploading] = useState(false);
  const [currentPhoneValue, setCurrentPhoneValue] = useState('');
  const initialLoadRef = useRef(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  // revoke previous blob preview to avoid memory leaks
  const safeSetPreview = useCallback((setter: React.Dispatch<React.SetStateAction<string>>) => {
    return (next: string) => {
      setter((prev) => {
        if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
        return next;
      });
    };
  }, []);

  const setAvatarPreviewSafe = useMemoSetter(setAvatarPreview, safeSetPreview);
  const setBannerPreviewSafe = useMemoSetter(setBannerPreview, safeSetPreview);

  function useMemoSetter(
    valueSetter: React.Dispatch<React.SetStateAction<string>>,
    maker: (s: React.Dispatch<React.SetStateAction<string>>) => (next: string) => void
  ) {
    // helper to keep stable ref
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useCallback(maker(valueSetter), [maker, valueSetter]);
  }

  const methods = useForm({
    resolver: yupResolver(EditAgencySchema(t)) as any,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    control,
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'extraEmails' as any,
  });

  // Initialize form + local states once when agency arrives
  useEffect(() => {
    if (!agency) return;

    reset({
      agencyName: agency?.agencyName,
      username: agency?.agencyName,
      avatar: agency?.avatar?.filePath,
      email: agency?.email,
      description: agency?.description,
      ibanNumber: agency?.ibanNumber,
      banner: agency?.banner?.filePath,
      phone: agency?.phone,
      licenseNumber: agency?.licenseNumber,
      companyAddress: agency?.companyAddress,
      extraEmails: agency?.extraEmails?.length ? agency.extraEmails : [],
      contacts: [
        {
          type: ExtraUsers.MANAGER,
          name: agency?.contacts?.find((c) => c.type === 'manager')?.name,
          email: agency?.contacts?.find((c) => c.type === 'manager')?.email,
          phone: agency?.contacts?.find((c) => c.type === 'manager')?.phone,
        },
        {
          type: ExtraUsers.FINANCE,
          name: agency?.contacts?.find((c) => c.type === 'finance')?.name,
          email: agency?.contacts?.find((c) => c.type === 'finance')?.email,
          phone: agency?.contacts?.find((c) => c.type === 'finance')?.phone,
        },
        {
          type: ExtraUsers.EMERGENCY,
          name: agency?.contacts?.find((c) => c.type === 'emergency')?.name,
          email: agency?.contacts?.find((c) => c.type === 'emergency')?.email,
          phone: agency?.contacts?.find((c) => c.type === 'emergency')?.phone,
        },
      ],
      socialMedia: {
        snapchat: agency?.socialMedia?.snapchat,
        meta: agency?.socialMedia?.meta,
        instagram: agency?.socialMedia?.instagram,
        tiktok: agency?.socialMedia?.tiktok,
      },
    });

    if (!initialLoadRef.current) {
      initialLoadRef.current = true;

      // previews can be remote filePath
      setAvatarPreview(agency?.avatar?.filePath || '');
      setBannerPreview(agency?.banner?.filePath || '');

      setAvatarId(agency?.avatar?.id || '');
      setBannerId(agency?.banner?.id || '');

      setCurrentPhoneValue(agency?.phone || '');
    }
  }, [agency, reset]);

  // Ensure phone field is set inside RHF
  useEffect(() => {
    if (currentPhoneValue) {
      setValue('phone', currentPhoneValue, { shouldValidate: true, shouldDirty: true });
      register('phone');
    }
  }, [register, currentPhoneValue, setValue]);

  // Parse phone on initial load (optional)
  useEffect(() => {
    if (agency?.phone && !currentPhoneValue) {
      try {
        const parsedNumber = parsePhoneNumber(agency.phone);
        if (parsedNumber) setCurrentPhoneValue(agency.phone);
      } catch (error) {
        console.error('Error parsing phone number:', error);
      }
    }
  }, [agency?.phone, currentPhoneValue]);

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
      toast({ variant: 'error', description: 'File size exceeds 5MB. Please upload a smaller file.' });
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
        kind === 'avatar' ? await uploadAgencyAvatar(formData) : await uploadAgencyBanner(formData);

      if (uploadResp?.id) setId(uploadResp.id);
      else toast({ variant: 'error', description: 'Failed to get uploaded file ID.' });
    } catch {
      toast({ variant: 'error', description: `Failed to upload ${kind}.` });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // ✅ File-based uploader (REQUIRED for cropped banner)
  const uploadAgencyImageFile = async (
    kind: UploadKind,
    file: File,
    setPreview: (url: string) => void,
    setId: (id: string) => void
  ) => {
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      toast({ variant: 'error', description: 'File size exceeds 5MB. Please upload a smaller file.' });
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append('file', file);

      const uploadResp =
        kind === 'avatar' ? await uploadAgencyAvatar(formData) : await uploadAgencyBanner(formData);

      if (uploadResp?.id) setId(uploadResp.id);
      else toast({ variant: 'error', description: 'Failed to get uploaded file ID.' });
    } catch {
      toast({ variant: 'error', description: `Failed to upload ${kind}.` });
    } finally {
      setIsUploading(false);
    }
  };

  const handlePhoneInputChange = (phone: string, isValid?: boolean) => {
    if (phone !== currentPhoneValue) {
      setCurrentPhoneValue(phone);
      setValue('phone', phone, { shouldValidate: true, shouldDirty: true });
      if (phone && isValid) clearErrors('phone');
    }
  };

  const onSubmit = async (data: any) => {
    const avatarToSend = avatarId || agency?.avatar?.id || null;
    const bannerToSend = bannerId || agency?.banner?.id || null;

    if (data.password && data.password !== data.confirmPassword) {
      toast({ variant: 'error', description: t('validationMessages.passwordsDoNotMatch') });
      return;
    }

    // CONTACTS VALIDATION
    const contacts = data.contacts || [];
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
      toast({ variant: 'error', description: 'Please complete all contact fields (name, email, phone).' });
      return;
    }

    const filteredContacts = contacts.filter(
      (c: any) => c && c.name?.trim() && c.email?.trim() && (c.phone?.trim()?.length ?? 0) > 5
    );

    const sanitizedExtraEmails = (data.extraEmails || [])
      .map((email: string) => email?.trim())
      .filter(Boolean);

    const payload = {
      ...data,
      extraEmails: sanitizedExtraEmails,
      contacts: filteredContacts,
      agencyName: data.agencyName?.trim(),
      username: data.agencyName?.trim(),
      banner: bannerToSend,
      avatar: avatarToSend,
      firstName: '',
      lastName: '',
    };

    try {
      await updateAgency.mutateAsync({ id: agencyId, data: payload });
      await refetchAgency();
      router.push(`/${locale}/panel/agencies/${agencyId}`);
    } catch (error: any) {
      const status = error?.response?.status;
      const backendMessage = error?.response?.data?.message || error?.response?.data?.errors || error?.message;

      const description = Array.isArray(backendMessage)
        ? backendMessage.join(', ')
        : backendMessage || 'Failed to update agency details.';

      if (status === 409 || /exist|duplicate/i.test(String(description))) {
        setError('agencyName', { type: 'server', message: description });
      }

      toast({ variant: 'error', description });
    }
  };

  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <FormProvider {...methods}>
        <form className="w-full space-y-4" onSubmit={handleSubmit(onSubmit)}>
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

              <Button type="submit" disabled={isUploading || updateAgency.isPending}>
                {updateAgency.isPending
                  ? t('common.buttons.saving')
                  : isUploading
                    ? t('common.buttons.uploading')
                    : t('common.buttons.save')}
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
              uploadAvatar={(e, setPreview, setId) => uploadAgencyImage('avatar', e, setPreview, setId)}
              // ✅ banner cropper uses this on Save
              uploadBannerFile={(file, setPreview, setId) => uploadAgencyImageFile('banner', file, setPreview, setId)}
              maxSizeMB={MAX_FILE_SIZE_MB}
            />

            <div className="mb-4">
              <FloatingInput
                label={t('components.table.fields.agency_name')}
                error={(errors as any)?.agencyName?.message}
                {...register('agencyName')}
                placeholder="Company name"
                type="text"
                locale={locale}
              />
            </div>

            <div className="mb-4">
              <FloatingInput
                label={t('components.table.fields.email')}
                {...register('email')}
                error={(errors as any)?.email?.message}
                placeholder="exp: company@gmail.com"
                type="email"
                locale={locale}
                className="rtl:font-english-medium"
              />
            </div>

            <div className="mb-4">
              <FloatingInput
                label={t('components.table.fields.ibanNumber')}
                {...register('ibanNumber')}
                error={(errors as any)?.ibanNumber?.message}
                type="text"
                locale={locale}
                className="rtl:font-english-medium"
                onInput={(e: any) => {
                  const valueWithoutSpaces = e.target.value.replace(/\s+/g, '');
                  setValue('ibanNumber', valueWithoutSpaces, { shouldValidate: true });
                }}
              />
            </div>

            <div className="mb-4">
              <PhoneInput
                value={currentPhoneValue}
                onChange={handlePhoneInputChange}
                name="phone"
                errorMessage={(errors as any)?.phone?.message}
                placeholder={t('components.table.fields.phoneNumber')}
                defaultCountry="IR"
                required
                showAllCountries={true}
                className="rtl:font-english-medium"
              />

              <div className="mt-1 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mr-1.5 h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                {t('components.form.phone_number_format_help')}
              </div>
            </div>
          </div>

          {/* Password Change Section */}
          <div className="my-6">
            <div className="mb-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-medium">{t('components.table.fields.password')}</h3>
                <Button type="button" variant="outline" onClick={() => setShowPasswordFields(!showPasswordFields)}>
                  {showPasswordFields ? t('common.buttons.cancel') : t('common.buttons.change_password')}
                </Button>
              </div>

              {showPasswordFields && (
                <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-center gap-3">
                    <FloatingInput
                      label={t('components.table.fields.new_password')}
                      {...register('password')}
                      error={(errors as any)?.password?.message}
                      type={showPassword ? 'text' : 'password'}
                      locale={locale}
                      className="rtl:font-english-medium"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <LucideEyeOff color="gray" /> : <Eye color="gray" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <FloatingInput
                      label={t('components.table.fields.confirm_password')}
                      {...register('confirmPassword')}
                      error={(errors as any)?.confirmPassword?.message}
                      type={showConfirmPassword ? 'text' : 'password'}
                      locale={locale}
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                      {showConfirmPassword ? <LucideEyeOff color="gray" /> : <Eye color="gray" />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
