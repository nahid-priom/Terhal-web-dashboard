'use client';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import React, { useEffect, useState, useRef } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { FloatingInput } from '@/components/common/floatingInput';
import { useAgency, useUpdateAgency } from '@/components/hooks/agencies';
import { toast } from '@/components/hooks/common/use-toast';
import EditAgencySchema from '@/validations/EditAgencySchema';
import { parsePhoneNumber } from '@/utils/phoneValidation';

import { Button } from '../common/button';
import { Label } from '../common/label';
import PhoneInput from '../common/phoneInput';
import { useFileUpload } from '../hooks/files/useUpload';
import { Camera } from '../icons';
import { Input } from '../common/input';
import { Eye, LucideEyeOff, Plus, Trash2 } from 'lucide-react';
import { ContactItem } from '../profile/EditProfileForm';
import { ExtraUsers } from '@/apis/users';
import SocialMedia from './SocialMedia';
import Contacts from './Contacts';

interface UpdateAgenciesFormProps {
  agencyId: string;
  locale: string;
}

const MAX_FILE_SIZE_MB = 5;

export default function UpdateAgenciesForm({ agencyId, locale }: UpdateAgenciesFormProps) {
  const { data: agency, refetch: refetchAgency } = useAgency(agencyId);
  const updateAgency = useUpdateAgency();
  const router = useRouter();
  const { uploadSingle, uploadAgencyBanner } = useFileUpload();
  const [image, setImage] = useState('');
  const [avatar, setAvatar] = useState('');
  const [banner, setBanner] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [currentPhoneValue, setCurrentPhoneValue] = useState('');
  const initialLoadRef = useRef(false);
  const t = useTranslations('translations');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const uploadFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void,
  ) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const fileSizeMB = file.size / (1024 * 1024);
      if (fileSizeMB > MAX_FILE_SIZE_MB) {
        toast({
          variant: "error",
          description: "File size exceeds 5MB. Please upload a smaller file."
        });
        return;
      }
      try {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        // First set the local preview image
        const previewUrl = URL.createObjectURL(file);
        setImageCallback(previewUrl);

        console.log('Uploading file...');
        const uploadResp = await uploadSingle(formData);
        console.log('Upload response:', uploadResp);

        if (uploadResp && uploadResp?.id) {
          console.log('Setting path callback with ID:', uploadResp.id);
          setPathCallback(uploadResp?.id);
        } else {
          console.error('Upload response missing ID');
        }
      }
      catch (error) {
        console.error('Error uploading file:', error);
        toast({
          variant: "error",
          description: "Failed to upload image."
        });
      }
      finally {
        setIsUploading(false);
      }
    }
  };
  const methods = useForm({
    resolver: yupResolver(EditAgencySchema(t)),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset, watch,
    setValue,
    setError,
    clearErrors, control
  } = methods
  console.log({ errors })
  const { fields, append, remove } =
    useFieldArray({
      control,
      name: "extraEmails" as unknown as never,
    });
  useEffect(() => {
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
      extraEmails: agency?.extraEmails?.length
        ? agency.extraEmails
        : [],
      contacts: [
        { type: ExtraUsers.MANAGER, name: agency?.contacts?.find(c => c.type == 'manager')?.name, email: agency?.contacts?.find(c => c.type == 'manager')?.email, phone: agency?.contacts?.find(c => c.type == 'manager')?.phone },
        { type: ExtraUsers.FINANCE, name: agency?.contacts?.find(c => c.type == 'finance')?.name, email: agency?.contacts?.find(c => c.type == 'finance')?.email, phone: agency?.contacts?.find(c => c.type == 'finance')?.phone },
        { type: ExtraUsers.EMERGENCY, name: agency?.contacts?.find(c => c.type == 'emergency')?.name, email: agency?.contacts?.find(c => c.type == 'emergency')?.email, phone: agency?.contacts?.find(c => c.type == 'emergency')?.phone }
      ],
      socialMedia: {
        snapchat: agency?.socialMedia?.snapchat,
        meta: agency?.socialMedia?.meta,
        instagram: agency?.socialMedia?.instagram,
        tiktok: agency?.socialMedia?.tiktok,
      }
    })
    if (agency && !initialLoadRef.current) {
      initialLoadRef.current = true;
      setImage(agency?.avatar?.filePath || '');
      setBannerImage(agency?.banner?.filePath || '');

      setAvatar(agency?.avatar?.id || '');
      setBanner(agency?.banner?.id || '');

      setCurrentPhoneValue(agency?.phone || '');
    }
  }, [agency, reset]);
  const uploadBanner = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setImageCallback: (imageUrl: string) => void,
    setPathCallback: (path: string) => void,
  ) => {
    if (!e.target.files?.[0]) return;

    const file = e.target.files[0];
    const fileSizeMB = file.size / (1024 * 1024);

    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      toast({
        variant: "error",
        description: "File size exceeds 5MB. Please upload a smaller file.",
      });
      return;
    }

    try {
      setIsUploading(true);

      const formData = new FormData();
      formData.append('file', file);

      // Set local preview first
      const previewUrl = URL.createObjectURL(file);
      setImageCallback(previewUrl);

      console.log('Uploading agency banner...');
      const uploadResp = await uploadAgencyBanner(formData); //  Use the new banner upload function
      console.log('Upload response:', uploadResp);

      if (uploadResp?.id) {
        console.log('Setting path callback with ID:', uploadResp.id);
        setPathCallback(uploadResp.id);
      } else {
        console.error('Upload response missing ID');
        toast({
          variant: "error",
          description: "Failed to get uploaded file ID.",
        });
      }
    } catch (error) {
      console.error('Error uploading banner:', error);
      toast({
        variant: "error",
        description: "Failed to upload banner.",
      });
    } finally {
      setIsUploading(false);
    }
  };
  // Ensure phone field is registered for RHF when using custom component
  useEffect(() => {
    if (currentPhoneValue) {
      setValue('phone', currentPhoneValue, { shouldValidate: true, shouldDirty: true });
      register('phone');
    }
  }, [register, currentPhoneValue]);

  const handlePhoneInputChange = (phone: string, isValid?: boolean) => {
    // Only update if value has changed to prevent infinite loops
    if (phone !== currentPhoneValue) {
      setCurrentPhoneValue(phone);
      setValue('phone', phone, { shouldValidate: true, shouldDirty: true });
      if (phone && isValid) {
        clearErrors('phone');
      }
    }
  };

  // Parse phone number to get country code and national number on initial load
  useEffect(() => {
    if (agency?.phone && !currentPhoneValue) {
      try {
        const parsedNumber = parsePhoneNumber(agency.phone);
        if (parsedNumber) {
          // This should trigger the PhoneInput component to correctly set both
          // the country code prefix and the subscriber number
          setCurrentPhoneValue(agency.phone);
        }
      } catch (error) {
        console.error('Error parsing phone number:', error);
      }
    }
  }, [agency?.phone, currentPhoneValue]);

  const onSubmit = async (data: any) => {
    const avatarToSend = avatar || (agency?.avatar?.id || null);
    const bannerToSend = banner || (agency?.banner?.id || null);

    if (data.password && data.password !== data.confirmPassword) {
      toast({
        variant: 'error',
        description: t('validationMessages.passwordsDoNotMatch'),
      });
      return;
    }

    // CONTACTS VALIDATION
    const contacts = data.contacts || [];

    const hasIncompleteContact = contacts.some((c: any) => {
      if (!c) return true;

      const nameValid = c.name?.trim();
      const emailValid = c.email?.trim();
      const phoneValid = (c.phone?.trim()?.length ?? 0) > 5;
      if (!nameValid && !emailValid && !phoneValid) {
        return false;
      }
      return !nameValid || !emailValid || !phoneValid;
    });

    if (hasIncompleteContact) {
      toast({
        variant: 'error',
        description: 'Please complete all contact fields (name, email, phone).',
      });
      return;
    }
    const filteredContacts =
      (data.contacts || []).filter(
        (c: any) =>
          c &&
          c.name?.trim() &&
          c.email?.trim() &&
          (c.phone?.trim()?.length ?? 0) > 5
      );
    const sanitizedExtraEmails = (data.extraEmails || [])
      .map((email: string) => email?.trim())
      .filter(Boolean);

    const _data = {
      ...data,
      extraEmails: sanitizedExtraEmails,
      contacts: filteredContacts,
      agencyName: data.agencyName?.trim(),
      username: data.agencyName?.trim(),
      avatar: avatarToSend,
      banner: bannerToSend,
      firstName: '',
      lastName: '',
    };

    try {
      await updateAgency.mutateAsync({
        id: agencyId,
        data: _data,
      });

      await refetchAgency();
      router.push(`/${locale}/panel/agencies/${agencyId}`);
    } catch (error: any) {
      const status = error?.response?.status;
      const backendMessage =
        error?.response?.data?.message ||
        error?.response?.data?.errors ||
        error?.message;

      const description = Array.isArray(backendMessage)
        ? backendMessage.join(', ')
        : backendMessage || 'Failed to update agency details.';

      if (status === 409 || /exist|duplicate/i.test(String(description))) {
        setError('agencyName', { type: 'server', message: description });
      }

      toast({
        variant: 'error',
        description,
      });
    }
  };


  return (
    <div className="rounded-2xl border border-[#F2F4F7] bg-[#FCFCFD] px-6 pb-6 pt-8">
      <FormProvider {...methods}>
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
                disabled={isUploading || updateAgency.isPending}
              >
                {updateAgency.isPending ? t('common.buttons.saving') : isUploading ? t('common.buttons.uploading') : t('common.buttons.save')}
              </Button>
            </div>
          </div>

          <div className="w-full lg:w-2/3">
            {/* Avatar Upload */}
            <div className="relative mb-6 size-[120px] ">
              {image ? (
                <Image
                  src={image}
                  alt="upload"
                  height={100}
                  width={100}
                  className="size-full rounded-full border border-[#E7E7E7] object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center rounded-full border border-[#E7E7E7] bg-gray-200">
                  <p className="text-gray-500">Upload</p>
                </div>
              )}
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

            <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              Formats: PNG, JPG, JPEG • Max size: 5MB
            </div>


            {/* Banner Upload */}
            <div className="relative mb-6 h-[200px] w-[800px] rounded-lg border border-[#E7E7E7] bg-gray-200">
              {bannerImage ? (
                <Image
                  src={bannerImage}
                  alt="banner upload"
                  layout="fill"
                  objectFit="fill"
                  className="rounded-lg"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-gray-500">
                  <p>Click to upload banner</p>
                </div>
              )}
              <input
                onChange={e => uploadBanner(e, setBannerImage, setBanner)}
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

            <div className="mb-4 w-fit flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              Formats: PNG, JPG, JPEG • Max size: 5MB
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
                label={t("components.table.fields.email")}
                {...register("email")}
                error={errors?.email?.message}
                placeholder="exp: company@gmail.com"
                type="email"
                locale={locale}
                className="rtl:font-['GOTHAM']"
              />
            </div>
            <div className="mb-4">
              <FloatingInput
                label={t("components.table.fields.ibanNumber")}
                {...register("ibanNumber")}
                error={errors?.ibanNumber?.message}
                type="text"
                locale={locale}
                className="rtl:font-['GOTHAM']"
                onInput={(e: any) => {
                  // Auto-remove spaces as user types
                  const valueWithoutSpaces = e.target.value.replace(/\s+/g, "");
                  setValue("ibanNumber", valueWithoutSpaces, { shouldValidate: true });
                }}
              />
            </div>
            <div className="mb-4">
              <PhoneInput
                value={currentPhoneValue}
                onChange={handlePhoneInputChange}
                name="phone"
                errorMessage={errors?.phone?.message}
                placeholder={t("components.table.fields.phoneNumber")}
                defaultCountry="IR"
                required
                showAllCountries={true}
                className="rtl:font-['GOTHAM']"
              />
              <div className="mt-1 flex items-center rounded-md bg-amber-50 p-2 text-xs text-amber-700">
                <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
                {t("components.form.phone_number_format_help")}
              </div>
            </div>
            {/* Extra Emails */}
            <div className="my-6">
              <Label className="mb-2 block">Extra Emails</Label>
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <Input
                      {...register(`extraEmails.${index}`)}
                      placeholder="extra@email.com"
                      type="email"
                      className="flex-1"
                    />
                    {fields.length > 1 && (
                      <button type="button" onClick={() => remove(index)}>
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append('')}
                  className="flex items-center gap-2"
                >
                  <Plus size={16} /> Add Email
                </Button>
              </div>
            </div>

          </div>
          <div className="my-6">

            {/* contacts */}
            <Contacts />
            {/* social media */}
            <SocialMedia />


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
            {/* Liancense Number */}
            <div className="flex w-full flex-col items-start gap-[4px] my-4">
              <Label >License Number</Label>
              <Input
                {...register("licenseNumber")}
                error={errors.licenseNumber}
                className="w-full rtl:font-['GOTHAM']"
                placeholder="Enter business license number"
              />
            </div>
            {/* Company Address */}
            <div className="flex w-full flex-col items-start gap-[4px] my-4">
              <Label >{t("components.table.fields.companyAddress")}</Label>
              <Input
                {...register("companyAddress")}
                error={errors.companyAddress}
                className="w-full rtl:font-['GOTHAM']"
                placeholder={t("components.table.fields.companyAddressPlaceholder")}
              />
            </div>

            {/* Password Change Section */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium">{t('components.table.fields.password')}</h3>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowPasswordFields(!showPasswordFields)}
                >
                  {showPasswordFields ? t('common.buttons.cancel') : t('common.buttons.change_password')}
                </Button>
              </div>

              {showPasswordFields && (
                <div className="space-y-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  <div className='flex justify-start items-center gap-3'>
                    <FloatingInput
                      label={t('components.table.fields.new_password')}
                      {...register('password')}
                      error={errors?.password?.message}
                      type={showPassword ? 'text' : "password"}
                      locale={locale}
                    />
                    <button type='button' onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <LucideEyeOff color='gray' /> : <Eye color='gray' />}
                    </button>
                  </div>

                  <div>
                    <div className='flex justify-start items-center gap-3'>
                      <FloatingInput
                        label={t('components.table.fields.confirm_password')}
                        {...register('confirmPassword')}
                        error={errors?.confirmPassword?.message}
                        type={showConfirmPassword ? 'text' : "password"}
                        locale={locale}
                      />
                      <button type='button' onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                        {showConfirmPassword ? <LucideEyeOff color='gray' /> : <Eye color='gray' />}
                      </button>
                    </div>

                  </div>
                </div>
              )}
            </div>
          </div >
        </form >
      </FormProvider>
    </div >
  );
}
